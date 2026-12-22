'use client';

import { useCallback, useState } from 'react';
import type { Drawing } from '@slop2gether/theme/components/drawing-surface.mjs';

type Step = { drawing: Drawing; series?: string };
type History = { steps: readonly Step[]; index: number };

const move = ({ steps, index }: History, by: number) => ({
  steps,
  index: steps[index + by] ? index + by : index,
});

/** Keeps earlier versions of a drawing. Unchanged strokes are shared, so a step takes little room. */
export function useDrawingHistory(initial: Drawing | (() => Drawing), limit = 200) {
  const [{ steps, index }, setHistory] = useState<History>(() => ({
    steps: [{ drawing: typeof initial === 'function' ? initial() : initial }],
    index: 0,
  }));

  /** Changes with the same `series`, such as one slider movement, form a single step. */
  const change = useCallback(
    (next: Drawing | ((drawing: Drawing) => Drawing), series?: string) =>
      setHistory((current) => {
        const step = current.steps[current.index];
        const drawing = typeof next === 'function' ? next(step.drawing) : next;
        if (drawing === step.drawing) return current;
        const joined = series !== undefined && series === step.series;
        const kept = current.steps.slice(0, current.index + (joined ? 0 : 1)).slice(-limit);
        return { steps: [...kept, { drawing, series }], index: kept.length };
      }),
    [limit],
  );
  const undo = useCallback(() => setHistory((current) => move(current, -1)), []);
  const redo = useCallback(() => setHistory((current) => move(current, 1)), []);

  return {
    drawing: steps[index].drawing,
    change,
    undo,
    redo,
    canUndo: index > 0,
    canRedo: index < steps.length - 1,
  };
}
