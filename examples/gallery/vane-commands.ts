import type { MenuBarMenu } from '@slop2gether/react';
import { combine } from './vane-combine';
import {
  changeParts,
  duplicateParts,
  emptySheet,
  entries,
  flipParts,
  openCockerel,
  removeParts,
} from './vane-document';
import { download } from './vane-export';
import {
  chooseTool,
  drawingOf,
  record,
  select,
  travel,
  type Tool,
  type VaneState,
} from './vane-state';

export type CombineCommand = 'unite' | 'subtract';

export const toolKeys: Record<string, Tool> = {
  v: 'move',
  a: 'points',
  p: 'pen',
  r: 'rectangle',
  e: 'ellipse',
};

function choice(state: VaneState) {
  const chosen = entries(drawingOf(state)).filter((entry) => entry.selected);
  const editable = chosen.length > 0 && chosen.every((entry) => !entry.locked && !entry.hidden);
  return { chosen, editable, ids: chosen.map(({ id }) => id) };
}

/** The lowest selected part keeps its name and metal. The others join it or are cut out. */
function combineParts(state: VaneState, command: CombineCommand): VaneState | string {
  const { chosen, editable } = choice(state);
  const base = chosen.at(-1);
  if (!editable || !base || chosen.length < 2) return state;
  const others = chosen.slice(0, -1);
  const path = combine(
    [base, ...others.reverse()].map(({ part }) => part.path),
    command,
  );
  if (!path.length) {
    return `Nothing of ${base.name} would be left. The parts stay as they are.`;
  }
  const drawing = removeParts(
    changeParts(drawingOf(state), [base.id], (part) => ({ ...part, path })),
    others.map(({ id }) => id),
  );
  const label = command === 'unite' ? 'Unite into ' : 'Cut out of ';
  const next = record(state, label + base.name, { ...drawing, selectedIds: [base.id] });
  return { ...next, points: [] };
}

export function menus(state: VaneState, wide: boolean): MenuBarMenu[] {
  const { chosen, editable } = choice(state);
  const none = !editable;
  const two = none || chosen.length < 2;
  const undoable = state.index > 0 || state.draft.length > 0;
  const keys = (...shortcut: string[]) => (wide ? { shortcut } : {});
  return [
    {
      value: 'file',
      label: 'File',
      items: [
        { value: 'export', label: 'Export SVG', ...keys('Ctrl', 'S') },
        { value: 'clear', label: 'Start with an empty sheet', separatorBefore: true },
        { value: 'sample', label: 'Return to the cockerel' },
      ],
    },
    {
      value: 'edit',
      label: 'Edit',
      items: [
        { value: 'undo', label: 'Undo', disabled: !undoable, ...keys('Ctrl', 'Z') },
        {
          value: 'redo',
          label: 'Redo',
          disabled: state.index === state.steps.length - 1,
          ...keys('Ctrl', 'Shift', 'Z'),
        },
        {
          value: 'duplicate',
          label: 'Duplicate',
          disabled: none,
          separatorBefore: true,
          ...keys('Ctrl', 'D'),
        },
        { value: 'delete', label: 'Delete', disabled: none, ...keys('Delete') },
        { value: 'all', label: 'Select all', ...keys('Ctrl', 'A') },
      ],
    },
    {
      value: 'part',
      label: 'Part',
      items: partItems(state, keys),
    },
    {
      value: 'view',
      label: 'View',
      items: [{ value: 'snap', label: 'Snap to points and spindle', checked: state.snapping }],
    },
  ];

  function partItems(_: VaneState, key: typeof keys): MenuBarMenu['items'] {
    return [
      { value: 'points', label: 'Edit points', disabled: none || !!chosen[1], ...key('A') },
      { value: 'unite', label: 'Unite', disabled: two, separatorBefore: true },
      { value: 'subtract', label: 'Subtract upper parts', disabled: two },
      { value: 'flip', label: 'Flip left to right', disabled: none, separatorBefore: true },
    ];
  }
}

/** Returns the next state, or a message when a command cannot do anything useful. */
export function run(command: string, state: VaneState): VaneState | string {
  const drawing = drawingOf(state);
  const { chosen, editable, ids } = choice(state);
  const name = chosen.length === 1 ? chosen[0].name : `${chosen.length} parts`;
  switch (command) {
    case 'clear':
      return { ...record(state, 'Clear sheet', emptySheet), tool: 'pen', draft: [], points: [] };
    case 'sample':
      return {
        ...record(state, 'Return to the cockerel', openCockerel()),
        tool: 'move',
        draft: [],
        points: [],
      };
    case 'undo': {
      if (state.draft.length) {
        const last = state.draft[state.draft.length - 1];
        const points = last.points.slice(0, -1);
        return {
          ...state,
          draft: points.length ? [...state.draft.slice(0, -1), { ...last, points }] : [],
          points: points.length ? [points.length - 1] : [],
        };
      }
      return travel(state, state.index - 1);
    }
    case 'redo':
      return travel(state, state.index + 1);
    case 'snap':
      return { ...state, snapping: !state.snapping };
    case 'all':
      return select(
        chooseTool(state, 'move'),
        entries(drawing)
          .filter(({ hidden, locked }) => !hidden && !locked)
          .map(({ id }) => id),
      );
    case 'points':
      return editable && chosen.length === 1 ? chooseTool(state, 'points') : state;
    case 'unite':
    case 'subtract':
      return combineParts(state, command);
  }
  if (!editable) return state;
  if (command === 'duplicate') {
    return { ...record(state, 'Duplicate ' + name, duplicateParts(drawing, chosen)), points: [] };
  }
  if (command === 'delete') {
    return { ...record(state, 'Remove ' + name, removeParts(drawing, ids)), points: [] };
  }
  if (command === 'flip') return record(state, 'Flip ' + name, flipParts(drawing, chosen));
  return state;
}

export function exportDrawing(state: VaneState) {
  download(drawingOf(state));
}
