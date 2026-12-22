import type { DrawingStroke, DrawingToolKind } from '@slop2gether/react';
import { letterOf } from './burl-letters';

export type Point = readonly [x: number, y: number];
type Style = { color: string; size: number; opacity?: number };

/** Reads points from text such as `10 20, 30 40`. */
export const points = (text: string) =>
  text.split(',').map((pair): Point => {
    const [x, y] = pair.trim().split(/\s+/).map(Number);
    return [x, y];
  });

const between = (a: number, b: number, share: number) => a + (b - a) * share;

/** Sample points on a smooth curve through all given points. */
export function smooth(points: readonly Point[], closed = false, steps = 6): Point[] {
  const count = points.length;
  const at = (i: number) =>
    closed ? points[(i + count) % count] : points[Math.max(0, Math.min(count - 1, i))];
  const result: Point[] = [];
  for (let i = 0; i < (closed ? count : count - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let step = 0; step < steps; step++) {
      const t = step / steps;
      const axis = (k: 0 | 1) =>
        0.5 *
        (2 * b[k] +
          (c[k] - a[k]) * t +
          (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t ** 2 +
          (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
      result.push([axis(0), axis(1)]);
    }
  }
  result.push(closed ? points[0] : points[count - 1]);
  return result;
}

/** Splits long straight pieces so that the hand can waver along them. */
function divide(points: readonly Point[], length = 22): Point[] {
  return points.flatMap((point, i) => {
    const next = points[i + 1];
    if (!next) return [point];
    const parts = Math.max(
      1,
      Math.round(Math.hypot(next[0] - point[0], next[1] - point[1]) / length),
    );
    return Array.from({ length: parts }, (_, part): Point => [
      between(point[0], next[0], part / parts),
      between(point[1], next[1], part / parts),
    ]);
  });
}

export const place =
  (x: number, y: number, degrees = 0, scale = 1) =>
  ([px, py]: Point): Point => {
    const angle = (degrees * Math.PI) / 180;
    return [
      x + scale * (px * Math.cos(angle) - py * Math.sin(angle)),
      y + scale * (px * Math.sin(angle) + py * Math.cos(angle)),
    ];
  };

/** Draws with an unsteady hand. The same seed always gives the same drawing. */
export function createHand(seed: number) {
  const strokes: DrawingStroke[] = [];
  let state = seed * 7919 + 13;
  const random = () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
  const spread = (amount: number) => (random() - 0.5) * 2 * amount;

  function add(tool: DrawingToolKind, { color, size, opacity = 1 }: Style, points: number[]) {
    strokes.push({ tool, color, size, opacity, points });
  }

  function trace(
    tool: DrawingToolKind,
    style: Style,
    points: readonly Point[],
    { waver = 0.9, press = 0.52 } = {},
  ) {
    const all = divide(points);
    const phase = [random() * 9, random() * 9, random() * 9];
    const flat = all.flatMap(([x, y], i) => {
      const end = Math.min(1, (i + 1) / 3, (all.length - i) / 4);
      const pressure = press * (0.45 + 0.55 * end) + 0.09 * Math.sin(i * 0.4 + phase[2]);
      return [
        Math.round((x + waver * Math.sin(i * 0.63 + phase[0]) + spread(waver * 0.25)) * 10) / 10,
        Math.round((y + waver * Math.sin(i * 0.51 + phase[1]) + spread(waver * 0.25)) * 10) / 10,
        Math.round(Math.max(0.1, Math.min(1, pressure)) * 100) / 100,
      ];
    });
    add(tool, style, flat);
  }

  /** Fills an outline with one stroke of a broad brush that runs back and forth. */
  function fill(style: Style, outline: readonly Point[], degrees = 0) {
    const turnBack = place(0, 0, degrees);
    const turned = outline.map(place(0, 0, -degrees));
    const ys = turned.map(([, y]) => y);
    const [top, bottom] = [Math.min(...ys), Math.max(...ys)];
    const half = style.size / 2;
    const rows = Math.max(1, Math.ceil((bottom - top - style.size) / (style.size * 0.72)));
    const path: Point[] = [];
    for (let row = 0; row <= rows; row++) {
      const y = between(top + half, bottom - half, row / rows);
      const crossings = turned.flatMap(([x, py], i) => {
        const [nextX, nextY] = turned[(i + 1) % turned.length];
        return py < y === nextY < y ? [] : [between(x, nextX, (y - py) / (nextY - py))];
      });
      if (crossings.length < 2) continue;
      const left = Math.min(...crossings) + half * 0.9;
      const right = Math.max(...crossings) - half * 0.9;
      const middle = (left + right) / 2;
      const ends = left < right ? [left, right] : [middle, middle + 1];
      if (row % 2) ends.reverse();
      path.push([ends[0] + spread(2), y], [ends[1] + spread(2), y + spread(2)]);
    }
    trace('wash', style, path.map(turnBack), { waver: 1.2 });
  }

  /** Short parallel strokes from a curve in one direction. */
  function hatch(
    style: Style,
    along: readonly Point[],
    [dx, dy]: Point,
    tool: DrawingToolKind = 'pencil',
  ) {
    for (const [x, y] of along) {
      const share = 0.7 + random() * 0.45;
      const start: Point = [x + spread(1.5), y + spread(1.5)];
      trace(tool, style, [start, [x + dx * share, y + dy * share]], { waver: 0.5 });
    }
  }

  function write(style: Style, text: string, x: number, y: number, height = 26, degrees = -1.5) {
    const at = place(x, y, degrees, height / 10);
    let left = 0;
    for (const character of text) {
      const { width, lines } = letterOf(character);
      const [offset, size] = [spread(0.35), 1 + spread(0.05)];
      for (const line of lines) {
        const points = line.map(([px, py]): Point => {
          const up = 10 - py;
          return at([
            left + px * size + up * 0.14 + spread(0.16),
            offset - up * size + spread(0.16),
          ]);
        });
        const flat = points.flatMap(([px, py], i) => [
          Math.round(px * 10) / 10,
          Math.round(py * 10) / 10,
          Math.round((0.5 - 0.15 * (i / points.length) + spread(0.05)) * 100) / 100,
        ]);
        add('ink', style, flat);
      }
      left += width + spread(0.2);
    }
  }

  return { strokes, random, spread, trace, fill, hatch, write };
}

export type Hand = ReturnType<typeof createHand>;
