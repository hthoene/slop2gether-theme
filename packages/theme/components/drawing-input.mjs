/* global clearTimeout, setTimeout */
import { drawShape, findShape } from './drawing-shapes.mjs';

const round = (value) => Math.round(value * 10) / 10;
const holdTime = 550;
/** Movement in screen pixels that a resting hand may make. */
const steady = 5;

/** Drops points that a straight line between their neighbours already covers. */
function simplify(points, tolerance) {
  if (points.length < 3) return points;
  const keep = new Set([0, points.length - 1]);
  const parts = [[0, points.length - 1]];
  while (parts.length) {
    const [start, end] = parts.pop();
    const [ax, ay, ap] = points[start];
    const [bx, by, bp] = points[end];
    const length = Math.hypot(bx - ax, by - ay);
    let [far, index] = [tolerance, 0];
    for (let i = start + 1; i < end; i++) {
      const [x, y, p] = points[i];
      const share = (i - start) / (end - start);
      const off = length
        ? Math.abs((bx - ax) * (y - ay) - (by - ay) * (x - ax)) / length
        : Math.hypot(x - ax, y - ay);
      // A change in pressure counts like a small detour.
      const distance = Math.max(off, Math.abs(p - ap - (bp - ap) * share) * tolerance * 9);
      if (distance > far) [far, index] = [distance, i];
    }
    if (!index) continue;
    keep.add(index);
    parts.push([start, index], [index, end]);
  }
  return points.filter((_, i) => keep.has(i));
}

const flatten = (points) =>
  points.flatMap(([x, y, p]) => [round(x), round(y), Math.round(p * 100) / 100]);

/**
 * Follows one finger, pen or mouse button. Positions are in drawing units, `scale` converts them
 * to screen pixels. `onHold` runs when the stroke turned into a clean shape.
 */
export function createStroke({ style, shape, scale, measured, onHold }) {
  const raw = [];
  let smooth;
  let ahead;
  let last;
  let anchor;
  let timer;
  let found;
  let even = false;

  function hold() {
    if (shape !== 'free' || style.tool === 'eraser' || raw.length < 4) return;
    const next = findShape(raw);
    const size = Math.max(...raw.map(([x, y]) => Math.hypot(x - raw[0][0], y - raw[0][1])));
    if (!next || size * scale < 28) return;
    found = next;
    onHold();
  }

  function restart(point) {
    if (anchor && Math.hypot(point[0] - anchor[0], point[1] - anchor[1]) * scale < steady) return;
    anchor = point;
    clearTimeout(timer);
    timer = setTimeout(hold, holdTime);
  }

  /** Without a pen, quick movements thin the line and slow ones let it swell. */
  function pressureOf({ pressure, time }, distance) {
    if (measured) return last ? last[2] + (pressure - last[2]) * 0.6 : pressure;
    if (!last) return 0.3;
    const elapsed = Math.max(1, time - last[3]);
    const speed = (distance * scale) / elapsed;
    const target = Math.max(0.24, Math.min(0.66, 0.68 - 0.16 * speed));
    return last[2] + (target - last[2]) * Math.min(0.5, elapsed / 60);
  }

  function add({ x, y, pressure, time }) {
    const distance = last ? Math.hypot(x - last[0], y - last[1]) : 0;
    if (last && distance * scale < 0.75) return;
    const point = [x, y, pressureOf({ pressure, time }, distance), time];
    raw.push(point);
    restart(point);
    // Follows closely at any event rate, but evens out the small jitter of sensors and hands.
    const pull = smooth ? 1 - Math.exp(-Math.max(5, time - last[3]) / 13) : 1;
    const from = smooth?.at(-1) ?? point;
    const next = [from[0] + (x - from[0]) * pull, from[1] + (y - from[1]) * pull, point[2]];
    (smooth ??= []).push(next);
    last = point;
  }

  function outline(tail) {
    if (shape !== 'free') return drawShape(shape, raw[0], last, even);
    if (found?.shape === 'line') return drawShape('line', raw[0], last, even);
    if (found) return { points: found.points, ...(found.sharp && { sharp: true }) };
    const end = last !== smooth.at(-1) && raw.length > 1 ? [last] : [];
    const points = [...smooth, ...end, ...(tail && ahead ? [[...ahead, last[2]]] : [])];
    return { points: flatten(tail ? points : simplify(points, 0.3 / scale)) };
  }

  return {
    add,
    /** A guess at the next position. It shortens the visible delay and is never kept. */
    predict: (point) => (ahead = point && [point.x, point.y]),
    constrain: (value) => (even = value),
    reach: () => Math.max(...raw.map(([x, y]) => Math.hypot(x - raw[0][0], y - raw[0][1]))) * scale,
    preview: () => ({ ...style, ...outline(true) }),
    finish() {
      clearTimeout(timer);
      return { ...style, ...outline(false) };
    },
    cancel: () => clearTimeout(timer),
  };
}

/** Counts fingers that touch together and leave again without moving. */
export function createTaps(onTap) {
  const fingers = new Map();
  let most = 0;
  let start = 0;
  let still = true;
  return {
    down({ pointerId, clientX, clientY, timeStamp }) {
      if (!fingers.size) [most, start, still] = [0, timeStamp, true];
      fingers.set(pointerId, [clientX, clientY]);
      most = Math.max(most, fingers.size);
    },
    move({ pointerId, clientX, clientY }) {
      const from = fingers.get(pointerId);
      if (from && Math.hypot(clientX - from[0], clientY - from[1]) > 10) still = false;
    },
    up({ pointerId, timeStamp, type }) {
      if (!fingers.delete(pointerId)) return;
      if (type === 'pointercancel') still = false;
      if (!fingers.size && still && most > 1 && timeStamp - start < 350) onTap(most);
    },
    spoil: () => (still = false),
  };
}
