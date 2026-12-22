import { useState, type PointerEvent, type RefObject } from 'react';
import {
  SelectionFrame,
  SelectionMarquee,
  type SelectionFrameProps,
  type CanvasGuide,
} from '@slop2gether/react';
import { inks, layers, thumbnail, selectionBounds, type Ink, type Poster } from './poster-art';

export type Tool = 'Move' | 'Select' | 'Fill' | 'Sample' | 'Pan';

type Props = {
  canvas: RefObject<SVGSVGElement | null>;
  name: string;
  poster: Poster;
  selection: ReturnType<typeof selectionBounds>;
  frame?: SelectionFrameProps;
  guides: readonly CanvasGuide[];
  onSnap: (message: string) => void;
  tool: Tool;
  ink: Ink;
  sample: (ink: Ink) => void;
  select: (ids: string[]) => void;
  previewSelection: (ids: string[] | null) => void;
  edit: (label: string, poster: Poster) => void;
};

function fill(poster: Poster, ids: string[], ink: Ink) {
  const art = { ...poster.art };
  for (const id of ids) art[id] = { ...art[id], ink };
  function update(items: Poster['items']): Poster['items'] {
    return items.map((item) =>
      item.children
        ? { ...item, children: update(item.children) }
        : ids.includes(item.id)
          ? { ...item, thumbnail: thumbnail(art[item.id]) }
          : item,
    );
  }
  return { ...poster, art, items: update(poster.items) };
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
  onSnap,
  tool,
  ink,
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
    if (tool === 'Sample') sample(target.art[targets[0]].ink);
    if (tool === 'Fill' && targets.some((id) => target.art[id].ink !== ink)) {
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
    onSnap('');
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
        (tool === 'Pan'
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
        onSnap(
          [vertical && `X ${x.guide}`, horizontal && `Y ${y.guide}`].filter(Boolean).join(' · '),
        );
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
        const { x, y, width, height, ink, art, scale, angle } = poster.art[id];
        const tx = x + (selected && drag ? drag.dx : 0);
        const ty = y + (selected && drag ? drag.dy : 0);
        return (
          <g
            key={id}
            color={inks[ink]}
            fill="currentColor"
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
        {(!frame || selection.length > 1 || drag) &&
          selection.map(({ id, x, y, width, height }) => {
            return (
              <g key={id} transform={`translate(${x + (drag?.dx ?? 0)} ${y + (drag?.dy ?? 0)})`}>
                <rect width={width} height={height} stroke="white" strokeWidth="2" />
                <rect
                  width={width}
                  height={height}
                  stroke="black"
                  strokeWidth="2"
                  strokeDasharray="5 5"
                />
              </g>
            );
          })}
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
