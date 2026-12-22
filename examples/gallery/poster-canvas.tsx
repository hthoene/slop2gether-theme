import { useState, type PointerEvent, type RefObject } from 'react';
import {
  SelectionFrame,
  SelectionMarquee,
  type SelectionFrameProps,
  type SelectionBox,
  type CanvasGuide,
} from '@slop2gether/react';
import {
  layers,
  paintAttributes,
  updateArtwork,
  selectionBounds,
  shapeArt,
  type Ink,
  type Poster,
  type Shape,
} from './poster-art';

export type Tool = 'Move' | 'Select' | 'Fill' | 'Sample' | 'Pan' | Shape;

type Props = {
  canvas: RefObject<SVGSVGElement | null>;
  name: string;
  poster: Poster;
  selection: ReturnType<typeof selectionBounds>;
  frame?: SelectionFrameProps;
  guides: readonly CanvasGuide[];
  onMove: (preview?: { dx: number; dy: number; snap: string }) => void;
  tool: Tool;
  ink: Ink;
  insert: (box: SelectionBox) => void;
  sample: (ink: Ink) => void;
  select: (ids: string[]) => void;
  previewSelection: (ids: string[] | null) => void;
  edit: (label: string, poster: Poster) => void;
};

export function isShape(tool: Tool): tool is Shape {
  return tool === 'Rectangle' || tool === 'Ellipse';
}

export function defaultBox(x = 240, y = 320): SelectionBox {
  return {
    x: Math.max(0, Math.min(360, x - 60)),
    y: Math.max(0, Math.min(560, y - 40)),
    width: 120,
    height: 80,
  };
}

function corner(event: PointerEvent<SVGRectElement>, guides: Props['guides']) {
  const area = event.currentTarget.getBoundingClientRect();
  const scale = area.width / 480;
  function coordinate(pixels: number, direction: CanvasGuide['orientation'], limit: number) {
    const value = pixels / scale;
    let nearest = Math.round(value);
    let distance = 6;
    for (const guide of guides) {
      const offset = Math.abs(guide.position - value) * scale;
      if (guide.orientation === direction && offset <= distance) {
        nearest = guide.position;
        distance = offset;
      }
    }
    return Math.max(0, Math.min(limit, nearest));
  }
  return {
    pointer: event.pointerId,
    clientX: event.clientX,
    clientY: event.clientY,
    x: coordinate(event.clientX - area.left, 'vertical', 480),
    y: coordinate(event.clientY - area.top, 'horizontal', 640),
  };
}

function Outline({ width, height }: Pick<SelectionBox, 'width' | 'height'>) {
  return (
    <g fill="none" strokeWidth="2">
      <rect width={width} height={height} stroke="white" />
      <rect width={width} height={height} stroke="black" strokeDasharray="5 5" />
    </g>
  );
}

function ShapeDraft({
  shape,
  color,
  guides,
  insert,
}: Pick<Props, 'guides' | 'insert'> & {
  shape: Shape;
  color: string;
}) {
  const [start, setStart] = useState<ReturnType<typeof corner>>();
  const [box, setBox] = useState<SelectionBox>();
  function cancel() {
    setStart(undefined);
    setBox(undefined);
  }
  function track(event: PointerEvent<SVGRectElement>, finish: boolean) {
    if (!start || event.pointerId !== start.pointer) return;
    const end = corner(event, guides);
    const width = Math.abs(end.x - start.x);
    const height = Math.abs(end.y - start.y);
    const next =
      Math.hypot(end.clientX - start.clientX, end.clientY - start.clientY) < 4
        ? defaultBox(start.x, start.y)
        : { x: Math.min(start.x, end.x), y: Math.min(start.y, end.y), width, height };
    if (!finish) return setBox(next);
    cancel();
    if (next.width && next.height) insert(next);
  }
  return (
    <>
      <rect
        width="480"
        height="640"
        pointerEvents="all"
        cursor="crosshair"
        tabIndex={-1}
        onPointerDown={(event) => {
          event.stopPropagation();
          if (!event.isPrimary || event.button !== 0 || start) return;
          event.preventDefault();
          event.currentTarget.focus({ preventScroll: true });
          event.currentTarget.setPointerCapture(event.pointerId);
          setStart(corner(event, guides));
        }}
        onPointerMove={(event) => track(event, false)}
        onPointerUp={(event) => track(event, true)}
        onPointerCancel={cancel}
        onLostPointerCapture={cancel}
        onBlur={cancel}
        onKeyDown={(event) => {
          if (!start) return;
          event.stopPropagation();
          if (event.key === 'Escape') cancel();
        }}
      />
      {box && (
        <g transform={`translate(${box.x} ${box.y})`} fill={color}>
          {shapeArt(shape, box)}
          <Outline width={box.width} height={box.height} />
        </g>
      )}
    </>
  );
}

function fill(poster: Poster, ids: string[], ink: Ink) {
  const art = { ...poster.art };
  for (const id of ids) art[id] = { ...art[id], ink, unfilled: false };
  return updateArtwork(poster, art, ids);
}

function move(poster: Poster, ids: string[], dx: number, dy: number) {
  const art = { ...poster.art };
  for (const id of ids) {
    const plate = art[id];
    art[id] = { ...plate, x: plate.x + dx, y: plate.y + dy };
  }
  return { ...poster, art };
}

function snapAxis(
  selection: Props['selection'],
  guides: readonly CanvasGuide[],
  axis: 'x' | 'y',
  pixels: number,
  scale: number,
) {
  let delta = Math.round(pixels / scale);
  let guide: number | undefined;
  if (!guides.length) return { delta, guide };

  const size = axis === 'x' ? 'width' : 'height';
  const orientation = axis === 'x' ? 'vertical' : 'horizontal';
  const start = Math.min(...selection.map((box) => box[axis]));
  const end = Math.max(...selection.map((box) => box[axis] + box[size]));
  let nearest = Infinity;
  for (const { orientation: direction, position } of guides) {
    if (direction !== orientation) continue;
    for (const anchor of [start, (start + end) / 2, end]) {
      const offset = position - anchor;
      const distance = Math.abs(offset * scale - pixels);
      if (distance <= 6 && distance < nearest) {
        nearest = distance;
        delta = offset;
        guide = position;
      }
    }
  }
  return { delta, guide };
}

type Drag = {
  pointer: number;
  startX: number;
  startY: number;
  dx: number;
  dy: number;
  highlight?: { path: string; scale: number };
};

export function PosterCanvas({
  canvas,
  name,
  poster,
  selection,
  frame,
  guides,
  onMove,
  tool,
  ink,
  insert,
  sample,
  select,
  previewSelection,
  edit,
}: Props) {
  const [drag, setDrag] = useState<Drag>();
  const highlight = drag?.highlight;
  const visible = layers(poster).filter((layer) => !layer.hidden);
  const ids = visible.filter((layer) => layer.selected).map((layer) => layer.id);
  const editable = ids.length > 0 && !selection.some((box) => box.locked);
  const label = ids.length === 1 ? poster.art[ids[0]].label : 'selection';

  function apply(target: Poster, targets: string[]) {
    if (!targets.length) return;
    if (tool === 'Sample') {
      const plate = target.art[targets[0]];
      sample(plate.unfilled && plate.stroke ? plate.stroke : plate.ink);
    }
    if (
      tool === 'Fill' &&
      targets.some((id) => target.art[id].unfilled || target.art[id].ink !== ink)
    ) {
      const subject = targets.length === 1 ? target.art[targets[0]].label : 'selection';
      edit(`Fill ${subject} · ${ink}`, fill(target, targets, ink));
    }
  }

  function start(event: PointerEvent<SVGGElement>, id: string, locked: boolean) {
    if (tool === 'Move' && locked) return;
    event.stopPropagation();
    if (event.button !== 0 || !event.isPrimary || drag) return;
    const svg = event.currentTarget.ownerSVGElement!;
    svg.focus({ preventScroll: true });
    const keep = ids.includes(id) && tool === 'Move';
    if (keep && !editable) return;
    if (!keep) select([id]);
    if (locked && tool !== 'Sample') return;
    if (tool !== 'Move') {
      apply({ ...poster, selectedIds: [id] }, [id]);
      return;
    }
    svg.setPointerCapture(event.pointerId);
    setDrag({
      pointer: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      dx: 0,
      dy: 0,
    });
  }

  function stop() {
    setDrag(undefined);
    onMove();
  }

  function nudge(dx: number, dy: number) {
    if (editable && (dx || dy)) {
      const members = selection.flatMap((box) => box.ids);
      edit('Move ' + label, move(poster, members, dx, dy));
    }
  }

  const candidates = selectionBounds({
    ...poster,
    selectedIds: poster.items.map((item) => item.id),
  }).filter((box) => !box.locked);

  const artwork = (
    <svg
      ref={canvas}
      viewBox="0 0 480 640"
      width="480"
      height="640"
      role="group"
      tabIndex={tool === 'Pan' ? -1 : 0}
      aria-label={
        name +
        ' poster. ' +
        (isShape(tool)
          ? 'Drag to draw, tap to place or press Enter to insert a centered ' +
            tool.toLowerCase() +
            '.'
          : tool === 'Pan'
            ? 'Use the view to pan.'
            : tool === 'Select'
              ? 'Drag around whole layers or use the layer list.'
              : tool === 'Move'
                ? 'Use arrow keys to move selected layers. Hold Shift for ten pixels.'
                : 'Press Enter to ' + tool.toLowerCase() + ' the selected artwork.')
      }
      style={{
        display: 'block',
        pointerEvents: tool === 'Pan' || tool === 'Select' ? 'none' : 'auto',
      }}
      onPointerMove={(event) => {
        if (!drag || drag.pointer !== event.pointerId) return;
        const scale = event.currentTarget.getBoundingClientRect().width / 480;
        const x = snapAxis(selection, guides, 'x', event.clientX - drag.startX, scale);
        const y = snapAxis(selection, guides, 'y', event.clientY - drag.startY, scale);
        const vertical = x.guide !== undefined;
        const horizontal = y.guide !== undefined;
        const path =
          (vertical ? `M${x.guide} 0V640` : '') + (horizontal ? `M0 ${y.guide}H480` : '');
        setDrag({
          ...drag,
          dx: x.delta,
          dy: y.delta,
          highlight: path ? { path, scale } : undefined,
        });
        onMove({
          dx: x.delta,
          dy: y.delta,
          snap: [vertical && `X ${x.guide}`, horizontal && `Y ${y.guide}`]
            .filter(Boolean)
            .join(' · '),
        });
      }}
      onPointerUp={(event) => {
        if (drag?.pointer === event.pointerId) {
          nudge(drag.dx, drag.dy);
          stop();
        }
      }}
      onLostPointerCapture={(event) => {
        if (drag?.pointer === event.pointerId) stop();
      }}
      onKeyDown={(event) => {
        if (drag) {
          event.stopPropagation();
          if (event.key === 'Escape') stop();
          return;
        }
        if (event.ctrlKey || event.metaKey || event.altKey) return;
        if (isShape(tool) && event.key === 'Enter') {
          event.preventDefault();
          insert(defaultBox());
          return;
        }
        if (tool !== 'Move') {
          if (event.key === 'Enter' && (editable || tool === 'Sample')) apply(poster, ids);
          return;
        }
        const step = event.shiftKey ? 10 : 1;
        const delta: Record<string, [number, number]> = {
          ArrowLeft: [-step, 0],
          ArrowRight: [step, 0],
          ArrowUp: [0, -step],
          ArrowDown: [0, step],
        };
        if (Object.hasOwn(delta, event.key)) {
          event.stopPropagation();
          event.preventDefault();
          nudge(...delta[event.key]);
        }
      }}
    >
      {visible.reverse().map(({ id, selected, locked }) => {
        const { x, y, width, height, art, scale, angle } = poster.art[id];
        const tx = x + (selected && drag ? drag.dx : 0);
        const ty = y + (selected && drag ? drag.dy : 0);
        return (
          <g
            key={id}
            {...paintAttributes(poster.art[id], poster.inks)}
            transform={
              `translate(${tx} ${ty})` +
              (angle ? ` rotate(${angle} ${width / 2} ${height / 2})` : '') +
              (scale && scale !== 1 ? ` scale(${scale})` : '')
            }
            cursor={
              tool === 'Sample' || (locked && tool === 'Move')
                ? 'crosshair'
                : locked || (selected && !editable && tool === 'Move')
                  ? 'not-allowed'
                  : tool === 'Move'
                    ? 'move'
                    : 'cell'
            }
            onPointerDown={(event) => start(event, id, locked)}
          >
            {art}
          </g>
        );
      })}
      <g data-selection="" pointerEvents="none" fill="none">
        {isShape(tool) ? (
          <ShapeDraft
            key={tool}
            shape={tool}
            color={poster.inks[ink]}
            guides={guides}
            insert={insert}
          />
        ) : (
          (!frame || selection.length > 1 || drag) &&
          selection.map(({ id, x, y, width, height }) => {
            return (
              <g key={id} transform={`translate(${x + (drag?.dx ?? 0)} ${y + (drag?.dy ?? 0)})`}>
                <Outline width={width} height={height} />
              </g>
            );
          })
        )}
        {highlight && (
          <>
            <path
              d={highlight.path}
              stroke="var(--s2g-on-accent)"
              strokeWidth={7 / highlight.scale}
            />
            <path d={highlight.path} stroke="var(--s2g-accent)" strokeWidth={5 / highlight.scale} />
          </>
        )}
      </g>
    </svg>
  );
  return (
    <>
      <SelectionMarquee
        width={480}
        height={640}
        items={candidates}
        disabled={tool !== 'Move' && tool !== 'Select'}
        onPreview={previewSelection}
        onChange={(ids) => {
          select(ids);
          canvas.current?.focus({ preventScroll: true });
        }}
      >
        {artwork}
      </SelectionMarquee>
      {frame && !drag && <SelectionFrame {...frame} />}
    </>
  );
}
