import type { Drawing, DrawingLayer } from '@slop2gether/react';
import { createHand, type Hand } from './burl-hand';

export const upright = { width: 900, height: 1200 };
export const across = { width: 1200, height: 900 };

export type Sheet = { sketch: Hand; lines: Hand; color: Hand; notes: Hand };

/** Draws a sample page by code, which is shorter than storing thousands of points. */
export function draw(
  size: { width: number; height: number },
  seed: number,
  paint: (sheet: Sheet) => void,
) {
  const sheet = {
    notes: createHand(seed + 3),
    lines: createHand(seed + 2),
    sketch: createHand(seed + 1),
    color: createHand(seed),
  };
  paint(sheet);
  const layers: DrawingLayer[] = [
    { id: 'notes', label: 'Notes', strokes: sheet.notes.strokes },
    { id: 'lines', label: 'Ink', strokes: sheet.lines.strokes },
    { id: 'sketch', label: 'Pencil', strokes: sheet.sketch.strokes },
    { id: 'color', label: 'Color', strokes: sheet.color.strokes },
  ];
  return { ...size, layers: layers.filter(({ strokes }) => strokes.length) } satisfies Drawing;
}
