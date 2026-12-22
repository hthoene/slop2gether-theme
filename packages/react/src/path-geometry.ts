import type { PathContour, PathPoint, PathPosition, VectorPath } from './path-data.js';

/** Finds a point by its position across all outlines, in drawing order. */
export function locate(path: VectorPath, index: number) {
  let start = 0;
  for (let contour = 0; contour < path.length; contour++) {
    const { points } = path[contour];
    if (index < start + points.length) {
      return { contour, start, local: index - start, point: points[index - start] };
    }
    start += points.length;
  }
}

export const pathPoints = (path: VectorPath): PathPoint[] => path.flatMap(({ points }) => points);

export function move(point: PathPoint, dx: number, dy: number): PathPoint {
  const shift = (at: PathPosition) => ({ x: at.x + dx, y: at.y + dy });
  return {
    ...point,
    ...shift(point),
    ...(point.in && { in: shift(point.in) }),
    ...(point.out && { out: shift(point.out) }),
  };
}

function mapPoints(
  path: VectorPath,
  indices: readonly number[],
  change: (point: PathPoint, index: number, contour: PathContour, local: number) => PathPoint,
): VectorPath {
  let index = -1;
  return path.map((contour) => ({
    ...contour,
    points: contour.points.map((point, local) =>
      indices.includes(++index) ? change(point, index, contour, local) : point,
    ),
  }));
}

export function movePoints(path: VectorPath, indices: readonly number[], dx: number, dy: number) {
  return mapPoints(path, indices, (point) => move(point, dx, dy));
}

export type HandleSide = 'in' | 'out';

/** Moves one handle. The other handle of a smooth point turns with it and keeps its length. */
export function moveHandle(
  path: VectorPath,
  index: number,
  side: HandleSide,
  to: PathPosition,
  independent = false,
) {
  return mapPoints(path, [index], (point) => {
    if (independent || !point.smooth) return { ...point, [side]: to, smooth: false };
    const other = side === 'in' ? 'out' : 'in';
    const length = Math.hypot(to.x - point.x, to.y - point.y);
    const opposite = point[other];
    if (!opposite || !length) return { ...point, [side]: to };
    const ratio = Math.hypot(opposite.x - point.x, opposite.y - point.y) / length;
    return {
      ...point,
      [side]: to,
      [other]: { x: point.x - (to.x - point.x) * ratio, y: point.y - (to.y - point.y) * ratio },
    };
  });
}

/** Pulls a matching pair of handles out of a point. */
export function pullHandles(path: VectorPath, index: number, to: PathPosition) {
  return mapPoints(path, [index], (point) => ({
    ...point,
    out: to,
    in: { x: 2 * point.x - to.x, y: 2 * point.y - to.y },
    smooth: true,
  }));
}

export function removeHandle(path: VectorPath, index: number, side: HandleSide) {
  return mapPoints(path, [index], (point) => ({ ...point, [side]: undefined, smooth: false }));
}

function neighbors({ points, closed }: PathContour, local: number) {
  const wrap = (index: number) => (closed ? points.at(index % points.length) : points[index]);
  return { before: wrap(local - 1), after: wrap(local + 1) };
}

/** Lays the handles along the line between both neighbors, a third of the way to each. */
function smoothed(point: PathPoint, contour: PathContour, local: number): PathPoint {
  const { before = point, after = point } = neighbors(contour, local);
  const known = point.in && point.out ? { a: point.in, b: point.out } : { a: before, b: after };
  const span = Math.hypot(known.b.x - known.a.x, known.b.y - known.a.y);
  if (!span) return { ...point, smooth: true };
  const x = (known.b.x - known.a.x) / span;
  const y = (known.b.y - known.a.y) / span;
  const reach = (side: HandleSide, other: PathPoint) => {
    const handle = point[side] ?? {
      x: (2 * point.x + other.x) / 3,
      y: (2 * point.y + other.y) / 3,
    };
    const length = Math.hypot(handle.x - point.x, handle.y - point.y);
    const sign = side === 'in' ? -1 : 1;
    return { x: point.x + sign * x * length, y: point.y + sign * y * length };
  };
  return {
    ...point,
    in: before === point ? undefined : reach('in', before),
    out: after === point ? undefined : reach('out', after),
    smooth: true,
  };
}

export function makeSmooth(path: VectorPath, indices: readonly number[]) {
  return mapPoints(path, indices, (point, _, contour, local) =>
    point.smooth ? point : smoothed(point, contour, local),
  );
}

/** Removes both handles, so straight sides meet at the point. */
export function makeCorner(path: VectorPath, indices: readonly number[]) {
  return mapPoints(path, indices, ({ x, y }) => ({ x, y }));
}

function mix(a: PathPosition, b: PathPosition, t: number) {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

/** Adds a point on the segment after `index` without changing the outline. */
export function insertPoint(path: VectorPath, index: number, t = 0.5): VectorPath {
  const found = locate(path, index);
  if (!found) return path;
  const { contour, local, point } = found;
  const { after } = neighbors(path[contour], local);
  if (!after || after === point) return path;
  const curved = point.out ?? after.in;
  const a = mix(point, point.out ?? point, t);
  const middle = mix(point.out ?? point, after.in ?? after, t);
  const b = mix(after.in ?? after, after, t);
  const left = mix(a, middle, t);
  const right = mix(middle, b, t);
  const added: PathPoint = curved
    ? { ...mix(left, right, t), in: left, out: right, smooth: true }
    : mix(point, after, t);
  const points = path[contour].points.slice();
  if (curved) {
    points[local] = { ...point, ...(point.out && { out: a }) };
    const next = (local + 1) % points.length;
    points[next] = { ...points[next], ...(after.in && { in: b }) };
  }
  points.splice(local + 1, 0, added);
  return path.map((item, at) => (at === contour ? { ...item, points } : item));
}

/** Removes points and drops outlines left with fewer than two. */
export function removePoints(path: VectorPath, indices: readonly number[]): VectorPath {
  let index = -1;
  return path
    .map((contour) => ({
      ...contour,
      points: contour.points.filter(() => !indices.includes(++index)),
    }))
    .filter(({ points }) => points.length > 1);
}

/** Opens a closed outline at a point or closes an open one. */
export function toggleClosed(path: VectorPath, index: number): VectorPath {
  const found = locate(path, index);
  if (!found) return path;
  const { contour, local } = found;
  return path.map((item, at) => {
    if (at !== contour) return item;
    if (!item.closed) return { ...item, closed: true };
    return { closed: false, points: [...item.points.slice(local), ...item.points.slice(0, local)] };
  });
}

function along(from: PathPoint, to: PathPoint, t: number) {
  const a = from.out ?? from;
  const b = to.in ?? to;
  const left = mix(mix(from, a, t), mix(a, b, t), t);
  const right = mix(mix(a, b, t), mix(b, to, t), t);
  return mix(left, right, t);
}

/** Finds the closest place on the outline to a position. */
export function nearestSegment(path: VectorPath, position: PathPosition) {
  let best: { index: number; t: number; distance: number; point: PathPosition } | undefined;
  let start = 0;
  for (const { points, closed } of path) {
    for (let local = 0; local < points.length - (closed ? 0 : 1); local++) {
      const from = points[local];
      const to = points[(local + 1) % points.length];
      const measure = (t: number) => {
        const point = along(from, to, t);
        const distance = Math.hypot(point.x - position.x, point.y - position.y);
        if (!best || distance < best.distance) best = { index: start + local, t, distance, point };
        return distance;
      };
      let t = 0;
      let shortest = Infinity;
      for (let step = 1; step < 24; step++) {
        const distance = measure(step / 24);
        if (distance < shortest) [t, shortest] = [step / 24, distance];
      }
      for (let reach = 1 / 48; reach > 1e-4; reach /= 2) {
        const before = measure(Math.max(0.001, t - reach));
        const after = measure(Math.min(0.999, t + reach));
        if (Math.min(before, after) >= shortest) continue;
        shortest = Math.min(before, after);
        t = before < after ? Math.max(0.001, t - reach) : Math.min(0.999, t + reach);
      }
    }
    start += points.length;
  }
  return best;
}

/** Turns a movement to the nearest multiple of 45°. */
export function constrain(from: PathPosition, to: PathPosition): PathPosition {
  const angle = Math.round(Math.atan2(to.y - from.y, to.x - from.x) / (Math.PI / 4));
  const x = Math.cos((angle * Math.PI) / 4);
  const y = Math.sin((angle * Math.PI) / 4);
  const length = (to.x - from.x) * x + (to.y - from.y) * y;
  return { x: from.x + x * length, y: from.y + y * length };
}
