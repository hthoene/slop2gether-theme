import { useEffect, useState } from 'react';
import type { ShapePaint, VectorPath } from '@slop2gether/react';
import { addPart, load, openCockerel, save, type Drawing } from './vane-document';

export type Tool = 'move' | 'points' | 'pen' | 'rectangle' | 'ellipse';

type Step = { id: string; label: string; drawing: Drawing; series?: string };

export type VaneState = {
  steps: readonly Step[];
  index: number;
  tool: Tool;
  /** Outline being drawn with the pen. It joins the drawing as one step when finished. */
  draft: VectorPath;
  points: readonly number[];
  snapping: boolean;
  paint: ShapePaint;
};

const historyLimit = 100;

function start(): VaneState {
  const saved = load();
  const drawing = saved?.drawing ?? openCockerel();
  return {
    steps: [{ id: '0', label: saved ? 'Open saved drawing' : 'Open Cockerel', drawing }],
    index: 0,
    tool: saved?.draft.length ? 'pen' : 'move',
    draft: saved?.draft ?? [],
    points: [],
    snapping: saved?.snapping ?? true,
    paint: { fill: 'copper', stroke: null, strokeWidth: 2 },
  };
}

export const drawingOf = (state: VaneState) => state.steps[state.index].drawing;

/** Adds a history step. Changes of the same series, such as one slider drag, share a step. */
export function record(state: VaneState, label: string, drawing: Drawing, series?: string) {
  if (drawing === drawingOf(state)) return state;
  const current = state.steps[state.index];
  const joined = series !== undefined && current.series === series;
  const before = state.steps.slice(0, state.index + (joined ? 0 : 1)).slice(-historyLimit);
  const last = before.at(-1);
  const id = joined ? current.id : String(Number(last?.id ?? 0) + 1);
  return { ...state, steps: [...before, { id, label, drawing, series }], index: before.length };
}

/** Selecting changes the current step in place, so undo skips over it. */
export function select(state: VaneState, selectedIds: readonly string[]): VaneState {
  const steps = state.steps.slice();
  steps[state.index] = {
    ...steps[state.index],
    drawing: { ...drawingOf(state), selectedIds },
  };
  return { ...state, steps, points: [] };
}

export function finishDraft(state: VaneState, path = state.draft): VaneState {
  const outline = path.filter(({ points }) => points.length > 1);
  if (!outline.length) return { ...state, draft: [], points: [] };
  // An outline that stays open is a line, so it needs a stroke to be seen.
  const line = outline.every(({ closed }) => !closed);
  const { paint } = state;
  const part = {
    path: outline,
    ...(line ? { fill: null, stroke: paint.stroke ?? paint.fill, strokeWidth: 4 } : paint),
  };
  const next = record(state, line ? 'Draw line' : 'Draw part', addPart(drawingOf(state), part));
  return { ...next, draft: [], points: [] };
}

/** Changes tools without losing an unfinished outline. */
export function chooseTool(state: VaneState, tool: Tool): VaneState {
  const next = state.tool === 'pen' && tool !== 'pen' ? finishDraft(state) : state;
  return { ...next, tool, points: [] };
}

export function travel(state: VaneState, index: number): VaneState {
  if (!state.steps[index] || index === state.index) return state;
  return { ...state, index, points: [] };
}

export function useVane() {
  const [state, setState] = useState(start);
  const [stored, setStored] = useState(true);
  const drawing = drawingOf(state);
  const { draft, snapping } = state;

  useEffect(() => {
    // Waiting briefly bundles quick changes such as a held arrow key.
    const write = () => setStored(save({ drawing, draft, snapping }));
    const timer = setTimeout(write, 200);
    window.addEventListener('pagehide', write);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pagehide', write);
    };
  }, [drawing, draft, snapping]);

  return { state, update: setState, stored };
}

export type Update = ReturnType<typeof useVane>['update'];
