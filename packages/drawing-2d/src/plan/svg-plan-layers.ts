/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */

import type { Drawing2D } from '../types.js';
import { transformPoint, type Transform2D } from '../svg-transform.js';
import { entityIdAttr, escapeXml, svgNum } from '../xml-escape.js';
import { dimensionsToSvg } from '../dimensions/dimension-svg.js';
import { planDimensionGraphics } from './dimensions/chains.js';

/** Paper height of room labels, mm. */
const LABEL_HEIGHT_MM = 2.5;

/** The room, label and dimension layers of `drawing`, empty when it carries none. */
export function createPlanLayers(drawing: Drawing2D, transform: Transform2D, dimensions: { paperScale: number; format?: (metres: number) => string }): string {
  let svg = '';
  const rooms = drawing.planRooms ?? [];
  if (rooms.length > 0) {
    svg += '  <g id="plan-rooms" inkscape:label="Rooms" inkscape:groupmode="layer" fill="none" stroke="#555555" stroke-width="0.13" stroke-linecap="round" stroke-dasharray="1.5 0.75">\n';
    for (const room of rooms) {
      svg += `    <g${entityIdAttr(room.entityId)} data-ifc-type="${escapeXml(room.ifcType)}" data-symbol="space">\n`;
      for (const { start, end } of room.lines) {
        const a = transformPoint(start, transform);
        const b = transformPoint(end, transform);
        svg += `      <line x1="${svgNum(a.x)}" y1="${svgNum(a.y)}" x2="${svgNum(b.x)}" y2="${svgNum(b.y)}"/>\n`;
      }
      svg += '    </g>\n';
    }
    svg += '  </g>\n';
  }
  const labels = drawing.planLabels ?? [];
  if (labels.length > 0) {
    svg += `  <g id="plan-labels" inkscape:label="Labels" inkscape:groupmode="layer" font-family="Arial, sans-serif" font-size="${LABEL_HEIGHT_MM}" text-anchor="middle" dominant-baseline="central" fill="#000000">\n`;
    for (const label of labels) {
      const p = transformPoint(label.position, transform);
      svg += `    <text x="${svgNum(p.x)}" y="${svgNum(p.y)}"${entityIdAttr(label.entityId)}>${escapeXml(label.text)}</text>\n`;
    }
    svg += '  </g>\n';
  }
  const graphics = planDimensionGraphics(drawing.planDimensions ?? [], dimensions);
  svg += dimensionsToSvg(graphics, (x, y) => transformPoint({ x, y }, transform), (mm) => mm);
  return svg;
}
