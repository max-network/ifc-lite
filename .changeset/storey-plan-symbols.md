---
"@ifc-lite/drawing-2d": minor
---

Storey plans now use the same cut, door operations and window sections as floor plans. Doors without a supported operation retain their geometry. Enable `stairArrows` to draw walking directions on visible flights.

When upgrading from the previous fork release, read room outlines from `Drawing2D.planRooms` and labels from `planLabels`. Render `planSymbols` with the projection line weight for doors, windows and the new `stair-arrow` kind. SVG and DXF export room boundaries on separate layers.
