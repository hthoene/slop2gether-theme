import type { PathPoint, PathPosition, VectorPath } from './path-data.js';
import {
  constrain,
  insertPoint,
  locate,
  makeCorner,
  makeSmooth,
  moveHandle,
  movePoints,
  nearestSegment,
  pathPoints,
  pullHandles,
  removeHandle,
  type HandleSide,
} from './path-geometry.js';

export type PathChange =
  'add' | 'close' | 'corner' | 'handle' | 'insert' | 'move' | 'open' | 'remove' | 'smooth';

export type PathSnap = (
  position: PathPosition,
  context: { scale: number; moving: readonly number[] },
) => PathPosition;

export type PathTarget =
  | { type: 'point'; index: number }
  | { type: 'handle'; index: number; side: HandleSide }
  | { type: 'segment'; index: number; t: number; point: PathPosition };

type Input = { shiftKey: boolean; altKey: boolean };

/** What a gesture shows while it runs and what it saves on release. */
export type PathResult = {
  path: VectorPath;
  change?: PathChange;
  selection?: readonly number[];
  area?: { from: PathPosition; to: PathPosition };
  finished?: boolean;
};

export type PathGesture = (to: PathPosition, input: Input, moved: boolean) => PathResult;

export type PathScene = {
  path: VectorPath;
  selection: readonly number[];
  scale: number;
  snap: PathSnap;
};

const distance = (a: PathPosition, b: PathPosition) => Math.hypot(a.x - b.x, a.y - b.y);

/** Handles show for a single selected point. They stay hidden while several move together. */
export function visibleHandles(path: VectorPath, selection: readonly number[]) {
  const point = selection.length === 1 ? locate(path, selection[0])?.point : undefined;
  if (!point) return [];
  return (['in', 'out'] as const).flatMap((side) => {
    const position = point[side];
    return position ? [{ side, position, point, index: selection[0] }] : [];
  });
}

/**
 * Finds what a pointer is aiming at. Measuring the distance keeps small points easy to hit at
 * any zoom and picks the closest one where several touch targets would overlap.
 */
export function findTarget(
  { path, selection, scale }: Omit<PathScene, 'snap'>,
  at: PathPosition,
  touch: boolean,
): PathTarget | undefined {
  const reach = (touch ? 22 : 9) / scale;
  const candidates = [
    ...visibleHandles(path, selection).map(({ side, position, index }) => ({
      target: { type: 'handle', side, index } as const,
      distance: distance(position, at),
    })),
    ...pathPoints(path).map((point, index) => ({
      target: { type: 'point', index } as const,
      // A handle resting on its own point stays reachable from slightly further away.
      distance: distance(point, at) - 0.01 / scale,
    })),
  ].filter((item) => item.distance <= reach);
  candidates.sort((a, b) => a.distance - b.distance);
  if (candidates.length) return candidates[0].target;
  const segment = nearestSegment(path, at);
  if (segment && segment.distance <= (touch ? 12 : 6) / scale) {
    return { type: 'segment', index: segment.index, t: segment.t, point: segment.point };
  }
}

function dragPoints(scene: PathScene, from: PathPosition, index: number): PathGesture {
  const { path, snap, scale } = scene;
  const point = locate(path, index)!.point;
  return (to, { shiftKey, altKey }, moved) => {
    if (!moved && altKey) {
      return point.smooth || point.in || point.out
        ? { path: makeCorner(path, [index]), change: 'corner', selection: [index] }
        : { path: makeSmooth(path, [index]), change: 'smooth', selection: [index] };
    }
    if (!moved) return { path, selection: [index] };
    if (altKey) {
      const end = shiftKey ? constrain(point, to) : to;
      return { path: pullHandles(path, index, end), change: 'handle', selection: [index] };
    }
    const moving = scene.selection.includes(index) ? scene.selection : [index];
    const target = { x: point.x + to.x - from.x, y: point.y + to.y - from.y };
    const end = shiftKey ? constrain(point, target) : snap(target, { scale, moving });
    return {
      path: movePoints(path, moving, end.x - point.x, end.y - point.y),
      change: 'move',
      selection: moving,
    };
  };
}

function inside({ x, y }: PathPosition, a: PathPosition, b: PathPosition) {
  return (
    x >= Math.min(a.x, b.x) &&
    x <= Math.max(a.x, b.x) && //
    y >= Math.min(a.y, b.y) &&
    y <= Math.max(a.y, b.y)
  );
}

export function editGesture(
  scene: PathScene,
  target: PathTarget | undefined,
  from: PathPosition,
  shift: boolean,
): PathGesture {
  const { path, selection, scale, snap } = scene;
  if (target?.type === 'point') {
    const { index } = target;
    if (!shift) return dragPoints(scene, from, index);
    const toggled = selection.includes(index)
      ? selection.filter((item) => item !== index)
      : [...selection, index];
    const drag = dragPoints(
      { ...scene, selection: [...new Set([...selection, index])] },
      from,
      index,
    );
    return (to, input, moved) => (moved ? drag(to, input, moved) : { path, selection: toggled });
  }
  if (target?.type === 'handle') {
    const { index, side } = target;
    const { point } = locate(path, index)!;
    return (to, { shiftKey, altKey }, moved) => {
      if (!moved) {
        return altKey
          ? { path: removeHandle(path, index, side), change: 'handle' }
          : { path, selection };
      }
      const end = shiftKey ? constrain(point, to) : snap(to, { scale, moving: [index] });
      return { path: moveHandle(path, index, side, end, altKey), change: 'handle' };
    };
  }
  if (target?.type === 'segment') {
    const index = target.index + 1;
    const inserted = insertPoint(path, target.index, target.t);
    const drag = dragPoints({ ...scene, path: inserted, selection: [] }, from, index);
    return (to, input, moved) => ({
      ...(moved ? drag(to, { ...input, altKey: false }, moved) : { path: inserted }),
      change: 'insert',
      selection: [index],
    });
  }
  return (to, _, moved) => {
    if (!moved) return { path, selection: shift ? selection : [] };
    const found = pathPoints(path).flatMap((point, index) =>
      inside(point, from, to) ? index : [],
    );
    return {
      path,
      selection: shift ? [...new Set([...selection, ...found])] : found,
      area: { from, to },
    };
  };
}

/** The outline that the pen continues, with the index of its first point. */
export function openContour(path: VectorPath) {
  const contour = path.at(-1);
  if (!contour || contour.closed || !contour.points.length) return;
  return { points: contour.points, start: pathPoints(path).length - contour.points.length };
}

export function closesPath({ path, scale }: PathScene, at: PathPosition, touch: boolean) {
  const open = openContour(path);
  if (!open || open.points.length < 2) return false;
  // Two straight points would close to a line with no area.
  if (open.points.length === 2 && !open.points.some((point) => point.out)) return false;
  const reach = (touch ? 22 : 9) / scale;
  const last = open.points[open.points.length - 1];
  const gap = distance(open.points[0], at);
  return gap <= reach && gap < distance(last, at);
}

function replaceLast(path: VectorPath, points: readonly PathPoint[], closed = false): VectorPath {
  return [...(openContour(path) ? path.slice(0, -1) : path), { points, closed }];
}

/** Places the next point. Dragging before release pulls out its curve handles. */
export function penGesture(scene: PathScene, from: PathPosition, touch: boolean): PathGesture {
  const { path, scale, snap } = scene;
  const open = openContour(path);
  const points = open?.points ?? [];
  const start = open?.start ?? pathPoints(path).length;
  const last = points[points.length - 1];

  if (closesPath(scene, from, touch)) {
    const [first, ...rest] = points;
    return (to, { shiftKey }, moved) => {
      const end = shiftKey ? constrain(first, to) : to;
      const arriving = moved && {
        in: { x: 2 * first.x - end.x, y: 2 * first.y - end.y },
        smooth: false,
      };
      return {
        path: replaceLast(path, [{ ...first, ...arriving }, ...rest], true),
        change: 'close',
        selection: [start],
        finished: true,
      };
    };
  }
  if (last && distance(last, from) <= (touch ? 22 : 9) / scale) {
    return (to, { shiftKey }, moved) => {
      const end = shiftKey ? constrain(last, to) : to;
      const next = { ...last, out: moved ? end : undefined, smooth: false };
      const changed = moved || last.out;
      return {
        path: replaceLast(path, [...points.slice(0, -1), next]),
        change: changed ? 'handle' : undefined,
        selection: [start + points.length - 1],
      };
    };
  }
  let anchor: PathPosition | undefined;
  return (to, { shiftKey }, moved) => {
    // The point stays where the pointer went down, even if Shift is pressed later.
    anchor ??= shiftKey && last ? constrain(last, from) : snap(from, { scale, moving: [] });
    const end = shiftKey ? constrain(anchor, to) : to;
    const point: PathPoint = moved
      ? {
          ...anchor,
          in: { x: 2 * anchor.x - end.x, y: 2 * anchor.y - end.y },
          out: end,
          smooth: true,
        }
      : { ...anchor };
    return {
      path: replaceLast(path, [...points, point]),
      change: 'add',
      selection: [start + points.length],
    };
  };
}

/** Takes back the last point placed with the pen. */
export function stepBack(path: VectorPath): VectorPath {
  const open = openContour(path);
  if (!open) return path;
  return open.points.length > 1 ? replaceLast(path, open.points.slice(0, -1)) : path.slice(0, -1);
}
