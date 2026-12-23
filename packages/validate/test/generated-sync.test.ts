/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */

import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { generateValidators } from '@ifc-lite/codegen';
import { describe, expect, it } from 'vitest';

// Check determinism independently of the checked-in copies during the migration (#29).
const schemas = join(__dirname, '..', '..', 'codegen', 'schemas');
const generated = join(__dirname, '..', 'src', 'generated');
const releases = [
  ['IFC2X3_TC1.exp', 'ifc2x3'],
  ['IFC4_ADD2_TC1.exp', 'ifc4'],
  ['IFC4X3.exp', 'ifc4x3'],
] as const;

describe('validator generation is deterministic and matches the checkout (#29)', () => {
  it('exposes the workspace generate command used by CI and publishing', () => {
    const manifest: unknown = JSON.parse(readFileSync(join(__dirname, '../../../package.json'), 'utf8'));
    expect(manifest).toMatchObject({ scripts: { generate: expect.stringMatching(/\S/) } });
  });

  it('rejects obsolete releases and extra files at the output root', () => {
    expect(readdirSync(generated).sort()).toEqual(releases.map(([, dir]) => dir).sort());
  });

  it.each(releases)('%s -> src/generated/%s (see README for clean regeneration)', (schema, dir) => {
    const source = readFileSync(join(schemas, schema), 'utf8').replace(/\r\n/g, '\n');
    const generate = () => generateValidators(source, { runtimeImport: '../../runtime/index.js' }).files;
    const files = generate();
    const again = generate();
    const output = join(generated, dir);
    const names = Object.keys(files).sort();
    expect(Object.keys(again).sort()).toEqual(names);
    expect(readdirSync(output).sort()).toEqual(names);
    for (const [name, content] of Object.entries(files)) {
      expect(again[name] === content, `${dir}/${name} is nondeterministic`).toBe(true);
      const committed = readFileSync(join(output, name), 'utf8').replace(/\r\n/g, '\n');
      expect(committed === content, `${dir}/${name} is stale`).toBe(true);
    }
  }, 60_000);
});
