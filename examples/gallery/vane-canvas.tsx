import { useMemo, useState } from 'react';
import {
  PathEditor,
  SelectionFrame,
  ZoomableCanvas,
  formatPath,
  type PathChange,
  type PathPosition,
  type PathSnap,
  type SelectionBox,
  type VectorPath,
} from '@slop2gether/react';
import { sheet } from './vane-art';
import {
  addPart,
  changeParts,
  entries,
  removeParts,
  type Drawing,
  type Entry,
} from './vane-document';
import { metalColor } from './vane-export';
import {
  ellipsePath,
  movePath,
  pathBounds,
  rectanglePath,
  snapAxis,
  transformPath,
  type Box,
} from './vane-geometry';
import {
  chooseTool,
  drawingOf,
  finishDraft,
  record,
  select,
  type Update,
  type VaneState,
} from './vane-state';
import { VaneSurface } from './vane-tools';

const changeLabels: Record<PathChange, string> = {
  add: 'Add point',
  close: 'Close outline',
  corner: 'Change to corner',
  handle: 'Bend curve',
  insert: 'Add point',
  move: 'Move point',
  open: 'Open outline',
  remove: 'Remove point',
  smooth: 'Change to smooth',
};

export const pointLabel = (change: PathChange, name: string) => changeLabels[change] + ' · ' + name;

function PartShape({ part }: Pick<Entry, 'part'>) {
  return (
    <path
      d={formatPath(part.path, 3)}
      fill={metalColor(part.fill)}
      fillRule="evenodd"
      stroke={metalColor(part.stroke)}
      strokeWidth={part.stroke ? part.strokeWidth : undefined}
      strokeLinejoin="round"
      strokeLinecap="round"
    />
  );
}

export function Thumbnail({ part }: Pick<Entry, 'part'>) {
  const box = pathBounds([part.path]) ?? { x: 0, y: 0, width: 1, height: 1 };
  const side = Math.max(box.width, box.height, 1) * 1.1;
  const x = box.x + box.width / 2 - side / 2;
  const y = box.y + box.height / 2 - side / 2;
  return (
    <svg className="vane-thumbnail" viewBox={`${x} ${y} ${side} ${side}`}>
      <PartShape part={part} />
    </svg>
  );
}

const grid = [
  ...Array.from({ length: 31 }, (_, index) => `M${(index + 1) * 20} 0V${sheet.height}`),
  ...Array.from({ length: 27 }, (_, index) => `M0 ${(index + 1) * 20}H${sheet.width}`),
].join('');

let context: CanvasRenderingContext2D | null | undefined;

/** Finds the topmost visible part at a position. Works alike in all browser engines. */
export function hitPart(list: readonly Entry[], { x, y }: PathPosition, reach: number) {
  context ??= document.createElement('canvas').getContext('2d');
  return list.find(({ part, hidden, locked }) => {
    if (hidden || locked || !context) return false;
    const outline = new Path2D(formatPath(part.path, 3));
    context.lineWidth = (part.stroke ? part.strokeWidth : 0) + reach * 2;
    return (
      (part.fill && context.isPointInPath(outline, x, y, 'evenodd')) ||
      context.isPointInStroke(outline, x, y)
    );
  });
}

type Lines = { x?: number; y?: number };

function snapTargets(list: readonly Entry[], still: (entry: Entry) => boolean) {
  const xs = [sheet.spindle];
  const ys: number[] = [];
  for (const entry of list) {
    if (entry.hidden || !still(entry)) continue;
    for (const { points } of entry.part.path) {
      for (const point of points) {
        xs.push(point.x);
        ys.push(point.y);
      }
    }
  }
  return { xs, ys };
}

function shift(box: Box, dx: number, dy: number) {
  const { x, y, width, height } = box;
  return {
    xs: [x + dx, x + dx + width / 2, x + dx + width],
    ys: [y + dy, y + dy + height / 2, y + dy + height],
  };
}

export type CanvasProps = {
  state: VaneState;
  update: Update;
  onPreview: (drawing: Drawing | null) => void;
  preview: Drawing | null;
};

function usePointSnap({ state, onLines }: { state: VaneState; onLines: (lines: Lines) => void }) {
  const drawing = drawingOf(state);
  return useMemo((): PathSnap => {
    const list = entries(drawing);
    return (at, { scale, moving }) => {
      if (!state.snapping) return at;
      const drawn =
        state.tool === 'pen' ? state.draft : list.find((item) => item.selected)?.part.path;
      const { xs, ys } = snapTargets(list, (item) => state.tool === 'pen' || !item.selected);
      (drawn ?? [])
        .flatMap(({ points }) => points)
        .forEach((point, index) => {
          if (moving.includes(index)) return;
          xs.push(point.x);
          ys.push(point.y);
        });
      const x = snapAxis([at.x], xs, 6 / scale);
      const y = snapAxis([at.y], ys, 6 / scale);
      onLines({ x: x?.at, y: y?.at });
      return { x: x?.at ?? at.x, y: y?.at ?? at.y };
    };
  }, [drawing, state.draft, state.tool, state.snapping, onLines]);
}

export function VaneCanvas({ state, update, preview, onPreview }: CanvasProps) {
  const drawing = drawingOf(state);
  const { tool, draft, points, snapping, paint } = state;
  const [lines, setLines] = useState<Lines>({});
  const list = entries(drawing);
  const shown = entries(preview ?? drawing);
  const chosen = list.filter((entry) => entry.selected && !entry.hidden);
  const free = chosen.filter((entry) => !entry.locked);
  const edited = chosen.length === 1 && free.length === 1 ? chosen[0] : undefined;
  const box = pathBounds(chosen.map(({ part }) => part.path));
  const shownBox = pathBounds(
    shown.filter((entry) => entry.selected && !entry.hidden).map(({ part }) => part.path),
  );
  const snap = usePointSnap({ state, onLines: setLines });
  const [frame, setFrame] = useState<SelectionBox | null>(null);

  function clear() {
    setLines({});
    setFrame(null);
    onPreview(null);
  }

  const chosenIds = free.map(({ id }) => id);
  const reshape = (change: (path: VectorPath) => VectorPath) =>
    changeParts(drawing, chosenIds, (part) => ({ ...part, path: change(part.path) }));
  const subject = chosen.length === 1 ? chosen[0].name : `${chosen.length} parts`;

  function moveParts(dx: number, dy: number, scale: number, done: boolean) {
    if (!box || !free.length) return clear();
    let by = { dx, dy };
    if (snapping) {
      const { xs, ys } = snapTargets(list, (entry) => !entry.selected);
      const edges = shift(box, dx, dy);
      const x = snapAxis(edges.xs, xs, 6 / scale);
      const y = snapAxis(edges.ys, ys, 6 / scale);
      by = { dx: dx + (x?.by ?? 0), dy: dy + (y?.by ?? 0) };
      setLines({ x: x?.at, y: y?.at });
    }
    const next = reshape((path) => movePath(path, by.dx, by.dy));
    if (!done) return onPreview(next);
    clear();
    update((now) => record(now, 'Move ' + subject, next));
  }

  function draw(area: Box) {
    if (tool !== 'rectangle' && tool !== 'ellipse') return;
    const path = tool === 'rectangle' ? rectanglePath(area) : ellipsePath(area);
    const name = tool === 'rectangle' ? 'Rectangle' : 'Ellipse';
    const next = addPart(drawing, { ...paint, path }, name);
    update((now) => ({ ...record(now, 'Draw ' + name.toLowerCase(), next), tool: 'move' }));
  }

  function selectArea(area: Box, add: boolean) {
    const inside = list.filter(({ part, hidden, locked }) => {
      const bounds = pathBounds([part.path]);
      if (hidden || locked || !bounds) return false;
      return (
        bounds.x < area.x + area.width && //
        bounds.x + bounds.width > area.x &&
        bounds.y < area.y + area.height &&
        bounds.y + bounds.height > area.y
      );
    });
    const ids = inside.map(({ id }) => id);
    const before = add ? chosen.map(({ id }) => id) : [];
    update((now) => select(now, [...new Set([...before, ...ids])]));
  }

  function pick(entry: Entry | undefined, add: boolean) {
    if (!entry) {
      if (!add) update((now) => select(now, []));
      return;
    }
    const ids = chosen.map(({ id }) => id);
    if (!add && entry.selected) return;
    const others = ids.filter((id) => id !== entry.id);
    const toggled = entry.selected ? others : [...ids, entry.id];
    update((now) => select(now, add ? toggled : [entry.id]));
  }

  const pen = tool === 'pen';
  const editing = pen || (tool === 'points' && edited);

  return (
    <ZoomableCanvas
      className="vane-canvas"
      width={sheet.width}
      height={sheet.height}
      label="Cockerel"
      labels={{ controls: 'View' }}
      artworkGestures
    >
      <svg
        viewBox={`0 0 ${sheet.width} ${sheet.height}`}
        role="img"
        aria-label={`Weathervane with ${list.length} parts on a ${sheet.width} by ${sheet.height} mm sheet`}
        style={{ overflow: 'visible' }}
      >
        <rect width={sheet.width} height={sheet.height} fill="#eef0ea" />
        <path d={grid} stroke="#c9d3d0" strokeWidth="0.5" />
        <path
          d={`M${sheet.spindle} 0V${sheet.height}`}
          stroke="#7b8a8c"
          strokeDasharray="8 3 2 3"
          strokeWidth="0.8"
        />
        {shown
          .filter(({ hidden }) => !hidden)
          .reverse()
          .map(({ id, part }) => (
            <PartShape key={id} part={part} />
          ))}
        {pen && draft.some(({ closed }) => closed) && (
          <PartShape part={{ ...paint, path: draft }} />
        )}
      </svg>
      {!editing && (
        <VaneSurface
          tool={tool === 'points' || pen ? 'move' : tool}
          label={tool === 'move' ? 'Parts' : 'Drawing area'}
          hit={(at, reach) => hitPart(list, at, reach)}
          onPick={pick}
          onMove={moveParts}
          onArea={selectArea}
          onDraw={draw}
          onCancel={clear}
          onOpen={(entry) => update((now) => chooseTool(select(now, [entry.id]), 'points'))}
        />
      )}
      {!editing && tool === 'move' && box && shownBox && (
        <SelectionFrame
          bounds={frame ?? { ...shownBox, angle: 0 }}
          disabled={
            !free.length || free.length < chosen.length || !box.width || !!preview !== !!frame
          }
          minWidth={4}
          rotationSide={shownBox.y < 60 ? 'bottom' : 'top'}
          onPreview={(next) => {
            setFrame(next);
            const from = { ...box, angle: 0 };
            onPreview(next && reshape((path) => transformPath(path, from, next)));
          }}
          onChange={(next) => {
            const from = { ...box, angle: 0 };
            const verb = next.angle ? 'Turn ' : 'Resize ';
            const changed = reshape((path) => transformPath(path, from, next));
            update((now) => record(now, verb + subject, changed));
          }}
        />
      )}
      {editing && (
        <PathEditor
          key={pen ? 'pen' : edited!.id}
          mode={pen ? 'pen' : 'edit'}
          labels={{ label: pen ? 'New outline' : 'Outline of ' + edited!.name }}
          path={pen ? draft : edited!.part.path}
          selection={points}
          snap={snap}
          onSelectionChange={(next) => update((now) => ({ ...now, points: next }))}
          onPreview={(path) => {
            if (!path) return clear();
            if (edited && !pen) {
              onPreview(changeParts(drawing, [edited.id], (part) => ({ ...part, path })));
            }
          }}
          onChange={(path, change) => {
            setLines({});
            if (pen) return update((now) => ({ ...now, draft: path }));
            update((now) => changeOutline(now, edited!, path, change));
          }}
          onFinish={(path) => update((now) => finishDraft(now, path))}
          onEmptyClick={(at) => {
            const entry = hitPart(list, at, 0);
            if (entry && entry.id !== edited?.id) update((now) => select(now, [entry.id]));
          }}
          onPointerLeave={() => setLines({})}
        />
      )}
      {(lines.x !== undefined || lines.y !== undefined) && (
        <svg className="vane-lines" aria-hidden="true">
          {lines.x !== undefined && <path d={`M${lines.x} -2000V3000`} />}
          {lines.y !== undefined && <path d={`M-2000 ${lines.y}H3000`} />}
        </svg>
      )}
    </ZoomableCanvas>
  );
}

/** Saves an edited outline. A part whose last points were removed leaves the drawing. */
export function changeOutline(
  state: VaneState,
  { id, name }: Entry,
  path: VectorPath,
  change: PathChange,
): VaneState {
  const drawing = drawingOf(state);
  if (!path.length) {
    return {
      ...record(state, 'Remove ' + name, removeParts(drawing, [id])),
      points: [],
      tool: 'move',
    };
  }
  return record(
    state,
    pointLabel(change, name),
    changeParts(drawing, [id], (part) => ({ ...part, path })),
  );
}
