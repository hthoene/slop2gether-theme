import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import {
  Button,
  Checkbox,
  ContextMenu,
  DockablePanels,
  EditHistory,
  MenuBar,
  Notice,
  Toolbar,
  type DockablePanel,
} from '@slop2gether/react';
import { VaneCanvas } from './vane-canvas';
import { exportDrawing, menus, run, toolKeys } from './vane-commands';
import { changeParts, type Drawing, entries } from './vane-document';
import { movePath } from './vane-geometry';
import { PartsPanel, ShapePanel, WindCheck, settle } from './vane-panels';
import { chooseTool, drawingOf, record, travel, useVane, type Tool } from './vane-state';
import { vaneStyles } from './vane-styles';

const tools: readonly [Tool, string, string, string][] = [
  ['move', 'Move', 'V', 'M5 3l14 8-6.2 1.6L9.6 19z'],
  ['points', 'Points', 'A', 'M4 18C6 8 14 4 20 6M2 16h4v4H2zM18 4h4v4h-4zM8 6.5h4v4H8z'],
  ['pen', 'Pen', 'P', 'M4 20l3-10 8-4 3 3-4 8zM4 20l7-7M15 6l3-3 3 3-3 3'],
  ['rectangle', 'Rectangle', 'R', 'M3 5h18v14H3z'],
  ['ellipse', 'Ellipse', 'E', 'M22 12a10 7.5 0 1 1-20 0a10 7.5 0 1 1 20 0z'],
];

const hints: Record<Tool, string> = {
  move: 'Drag parts to move them. Shift adds to the selection.',
  points: 'Drag points or handles. Click the outline to add a point, Alt-click to change its type.',
  pen: 'Click for a corner, drag for a curve. Close on the first point or press Escape.',
  rectangle: 'Drag a rectangle. Shift keeps it square.',
  ellipse: 'Drag an ellipse. Shift keeps it round.',
};

const touchHint = 'Drag points or handles. Tap the outline to add a point.';

function Icon({ d }: { d: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d={d} />
    </svg>
  );
}

function useNarrow() {
  const ref = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  useLayoutEffect(() => {
    const node = ref.current!;
    // Matches the width inside the border of DockablePanels where its panels move below.
    const measure = () => node.clientWidth && setNarrow(node.clientWidth - 2 < 768);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return { ref, narrow };
}

const arrows: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

export function VaneEditor() {
  const { state, update, stored } = useVane();
  const { ref, narrow } = useNarrow();
  const [preview, setPreview] = useState<Drawing | null>(null);
  const [problem, setProblem] = useState('');
  const drawing = drawingOf(state);
  const active = useRef(false);

  // Changing tools replaces the focused surface. Shortcuts need the focus to stay in the drawing.
  useEffect(() => {
    if (!active.current || document.activeElement !== document.body) return;
    const surface = ref.current!.querySelector<HTMLElement>('.s2g-path-surface, .vane-surface');
    surface?.focus({ preventScroll: true });
  }, [ref, state.tool, drawing]);

  function act(command: string) {
    setProblem('');
    if (command === 'export') return exportDrawing(state);
    const next = run(command, state);
    if (typeof next === 'string') setProblem(next);
    else update(next);
  }

  function nudge(dx: number, dy: number) {
    const free = entries(drawing).filter((item) => item.selected && !item.locked && !item.hidden);
    if (!free.length) return false;
    const ids = free.map(({ id }) => id);
    const name = free.length === 1 ? free[0].name : `${free.length} parts`;
    update((now) => {
      const next = changeParts(drawingOf(now), ids, (part) => ({
        ...part,
        path: movePath(part.path, dx, dy),
      }));
      return record(now, 'Move ' + name, next, 'nudge' + ids.join());
    });
    return true;
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement;
    if (event.defaultPrevented || target.closest('[role="menu"]')) return;
    const typing =
      target instanceof HTMLInputElement && !['range', 'checkbox'].includes(target.type);
    const key = event.key.toLowerCase();
    let done = false;
    if (event.ctrlKey || event.metaKey) {
      if (typing && key !== 's') return;
      const commands: Record<string, string> = { s: 'export', d: 'duplicate', a: 'all', y: 'redo' };
      const command = key === 'z' ? (event.shiftKey ? 'redo' : 'undo') : commands[key];
      if (command) act(command);
      done = !!command;
    } else if (!typing && !event.altKey) {
      const onSheet = !!target.closest('.vane-surface');
      if (onSheet && Object.hasOwn(arrows, event.key)) {
        const [x, y] = arrows[event.key];
        const reach = event.shiftKey ? 10 : 1;
        done = nudge(x * reach, y * reach);
      } else if (event.key === 'Delete' || (onSheet && event.key === 'Backspace')) {
        act('delete');
        done = true;
      } else if (onSheet && event.key === 'Enter') {
        act('points');
        done = true;
      } else if (event.key === 'Escape' && state.tool !== 'move') {
        update((now) => chooseTool(now, 'move'));
        done = true;
      } else if (Object.hasOwn(toolKeys, key) && !event.shiftKey) {
        update((now) => chooseTool(now, toolKeys[key]));
        done = true;
      }
    }
    if (!done) return;
    event.preventDefault();
    event.stopPropagation();
  }

  const shape = <ShapePanel state={state} update={update} preview={preview} onCombine={act} />;
  const panels: DockablePanel[] = [
    {
      id: 'parts',
      label: 'Parts',
      position: 'left',
      content: <PartsPanel state={state} update={update} />,
    },
    {
      id: 'history',
      label: 'History',
      position: narrow ? 'left' : 'right',
      content: (
        <EditHistory
          className="vane-history"
          aria-label="Drawing history"
          steps={state.steps}
          currentId={state.steps[state.index].id}
          onChange={(id) =>
            update((now) =>
              travel(
                now,
                now.steps.findIndex((step) => step.id === id),
              ),
            )
          }
        />
      ),
    },
  ];
  // On a phone the point fields belong directly under the drawing.
  if (!narrow)
    panels.splice(1, 0, { id: 'shape', label: 'Shape', position: 'right', content: shape });
  const bar = menus(state, !narrow);
  const lost =
    state.tool === 'points' && entries(drawing).filter((part) => part.selected).length !== 1;

  const hint = lost
    ? 'Choose a part to show its points.'
    : narrow && state.tool === 'points'
      ? touchHint
      : hints[state.tool];

  return (
    <div
      ref={ref}
      className="vane"
      onFocus={() => (active.current = true)}
      onKeyDown={onKeyDown}
      onKeyUp={(event) => {
        if (event.key.startsWith('Arrow')) update(settle);
      }}
    >
      <style>{vaneStyles}</style>
      <div className="vane-bar">
        <MenuBar label="Drawing" menus={bar} onAction={act} />
        <span role="status">
          {stored ? 'Kept on this device' : 'Cannot be kept on this device. Export to save it.'}
        </span>
        <Button variant="primary" onClick={() => act('export')}>
          Export SVG
        </Button>
      </div>
      <DockablePanels key={String(narrow)} title="Cockerel weathervane" panels={panels}>
        <div className="vane-workspace">
          <Toolbar
            label="Tools"
            orientation={narrow ? 'horizontal' : 'vertical'}
            groups={[
              {
                id: 'tools',
                label: 'Drawing tools',
                items: tools.map(([id, label, shortcut, d]) => ({
                  id,
                  label,
                  shortcut,
                  iconOnly: true,
                  pressed: state.tool === id,
                  icon: <Icon d={d} />,
                  onClick: () => update((now) => chooseTool(now, id)),
                })),
              },
              {
                id: 'history',
                label: 'Undo and redo',
                items: [
                  {
                    id: 'undo',
                    label: 'Undo',
                    shortcut: 'Ctrl+Z',
                    iconOnly: true,
                    icon: <Icon d="M9 5 3 11l6 6M3 11h11a7 7 0 0 1 7 7v1" />,
                    disabled: !state.index && !state.draft.length,
                    onClick: () => act('undo'),
                  },
                  {
                    id: 'redo',
                    label: 'Redo',
                    shortcut: 'Ctrl+Shift+Z',
                    iconOnly: true,
                    icon: <Icon d="M15 5l6 6-6 6M21 11H10a7 7 0 0 0-7 7v1" />,
                    disabled: state.index === state.steps.length - 1,
                    onClick: () => act('redo'),
                  },
                ],
              },
            ]}
          />
          <ContextMenu
            label="Part"
            items={[...bar[2].items, ...bar[1].items.filter((item) => item.value === 'delete')]}
            onAction={act}
          >
            <VaneCanvas state={state} update={update} preview={preview} onPreview={setPreview} />
          </ContextMenu>
          <div className="vane-notes">
            <p>{hint}</p>
            <label className="s2g-choice">
              <Checkbox checked={state.snapping} onChange={() => act('snap')} />
              Snap
            </label>
          </div>
          {problem && (
            <Notice variant="warning" role="alert" label="Not combined">
              {problem}
            </Notice>
          )}
          <WindCheck drawing={preview ?? drawing} />
          {narrow && <div className="vane-shape">{shape}</div>}
        </div>
      </DockablePanels>
    </div>
  );
}
