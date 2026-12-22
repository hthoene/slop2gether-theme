import { useState, type PointerEvent, type RefObject } from 'react';
import { inks, layers, thumbnail, type selectionBounds, type Ink, type Poster } from './poster-art';

export type Tool = 'Move' | 'Fill' | 'Sample' | 'Pan';

type Props = {
  canvas: RefObject<SVGSVGElement | null>;
  name: string;
  poster: Poster;
  selection: ReturnType<typeof selectionBounds>;
  tool: Tool;
  ink: Ink;
  sample: (ink: Ink) => void;
  select: (id: string) => void;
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

type Drag = { pointer: number; startX: number; startY: number; dx: number; dy: number };

export function PosterCanvas({
  canvas,
  name,
  poster,
  selection,
  tool,
  ink,
  sample,
  select,
  edit,
}: Props) {
  const [drag, setDrag] = useState<Drag>();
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
    event.stopPropagation();
    if (event.button !== 0 || !event.isPrimary || drag) return;
    const svg = event.currentTarget.ownerSVGElement!;
    svg.focus({ preventScroll: true });
    const keep = ids.includes(id) && tool === 'Move';
    if (keep && !editable) return;
    if (!keep) select(id);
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

  function nudge(dx: number, dy: number) {
    if (editable && (dx || dy)) {
      const members = selection.flatMap((box) => box.ids);
      edit('Move ' + label, move(poster, members, dx, dy));
    }
  }

  return (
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
          : tool === 'Move'
            ? 'Use arrow keys to move selected layers. Hold Shift for ten pixels.'
            : 'Press Enter to ' + tool.toLowerCase() + ' the selected artwork.')
      }
      style={{ pointerEvents: tool === 'Pan' ? 'none' : 'auto' }}
      onPointerMove={(event) => {
        if (!drag || drag.pointer !== event.pointerId) return;
        const scale = 480 / event.currentTarget.getBoundingClientRect().width;
        setDrag({
          ...drag,
          dx: Math.round((event.clientX - drag.startX) * scale),
          dy: Math.round((event.clientY - drag.startY) * scale),
        });
      }}
      onPointerUp={(event) => {
        if (drag?.pointer === event.pointerId) {
          nudge(drag.dx, drag.dy);
          setDrag(undefined);
        }
      }}
      onLostPointerCapture={(event) => {
        if (drag?.pointer === event.pointerId) setDrag(undefined);
      }}
      onKeyDown={(event) => {
        if (drag) {
          event.stopPropagation();
          if (event.key === 'Escape') setDrag(undefined);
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
        const { x, y, ink, art } = poster.art[id];
        return (
          <g
            key={id}
            color={inks[ink]}
            fill="currentColor"
            transform={`translate(${x + (selected && drag ? drag.dx : 0)} ${y + (selected && drag ? drag.dy : 0)})`}
            cursor={
              tool === 'Sample'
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
        {selection.map(({ id, x, y, width, height }) => {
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
      </g>
    </svg>
  );
}
