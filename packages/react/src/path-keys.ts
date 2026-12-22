import type { KeyboardEvent } from 'react';
import type { VectorPath } from './path-data.js';
import {
  locate,
  makeCorner,
  makeSmooth,
  moveHandle,
  movePoints,
  pathPoints,
  removeHandle,
  removePoints,
  type HandleSide,
} from './path-geometry.js';
import type { PathResult } from './path-gestures.js';

/** Collects arrow key presses until release, so holding a key makes one change. */
export type PathNudge = { base: VectorPath; dx: number; dy: number; result: PathResult };

type Focus = {
  path: VectorPath;
  selection: readonly number[];
  focused: number;
  side?: HandleSide;
  step: number;
};

const arrows: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

function nudged(focus: Focus, [x, y]: [number, number], before: PathNudge | null): PathNudge {
  const { selection, focused, side, step } = focus;
  const base = before?.base ?? focus.path;
  const dx = (before?.dx ?? 0) + x * step;
  const dy = (before?.dy ?? 0) + y * step;
  if (side) {
    // The focused handle belongs to the only selected point.
    const [index] = selection;
    const handle = locate(base, index)!.point[side]!;
    const path = moveHandle(base, index, side, { x: handle.x + dx, y: handle.y + dy });
    return { base, dx, dy, result: { path, change: 'handle' } };
  }
  const moving = selection.includes(focused) ? selection : [focused];
  const path = movePoints(base, moving, dx, dy);
  return { base, dx, dy, result: { path, change: 'move', selection: moving } };
}

function choose(key: string, { path, focused }: Focus) {
  const { length } = pathPoints(path);
  if (key === 'PageDown') return (focused + 1) % length;
  if (key === 'PageUp') return (focused + length - 1) % length;
  if (key === 'Home') return 0;
  if (key === 'End') return length - 1;
}

export function editWithKey(
  event: KeyboardEvent,
  focus: Focus,
  before: PathNudge | null,
): PathNudge | PathResult | undefined {
  const { path, selection, focused, side } = focus;
  const { length } = pathPoints(path);
  if (!length) return;
  if (Object.hasOwn(arrows, event.key)) {
    const factor = event.shiftKey ? 10 : 1;
    return nudged({ ...focus, step: focus.step * factor }, arrows[event.key], before);
  }
  // Releasing the arrow key saves the change first.
  if (before) return before;
  if (event.ctrlKey || event.metaKey) {
    return { path, selection: Array.from({ length }, (_, index) => index) };
  }
  const chosen = choose(event.key, focus);
  if (chosen !== undefined) {
    const others = selection.filter((index) => index !== chosen);
    return { path, selection: event.shiftKey ? [...others, chosen] : [chosen] };
  }
  const targets = selection.length ? selection : [focused];
  switch (event.key) {
    case 'Delete':
    case 'Backspace': {
      if (side) return { path: removeHandle(path, targets[0], side), change: 'handle' };
      const next = removePoints(path, targets);
      const left = pathPoints(next).length;
      const neighbor = Math.min(Math.max(0, Math.min(...targets) - 1), left - 1);
      return { path: next, change: 'remove', selection: left ? [neighbor] : [] };
    }
    case 's':
      return { path: makeSmooth(path, targets), change: 'smooth', selection: targets };
    case 'c':
      return { path: makeCorner(path, targets), change: 'corner', selection: targets };
    case 'Escape':
      return selection.length ? { path, selection: [] } : undefined;
  }
}
