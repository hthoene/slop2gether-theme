import { useEffect, useState, type ReactNode } from 'react';
import type {
  AlignmentCommand,
  FontSettings,
  LayerListItem,
  LayerListState,
  SelectionBox,
  ShapePaint,
} from '@slop2gether/react';

import { extent } from './poster-geometry';

export const inks = {
  Carbon: '#161820',
  Poppy: '#ff4524',
  Cobalt: '#243cce',
  Lilac: '#c7afff',
  Lemon: '#ffde42',
  Cream: '#fff3d7',
};

export type Ink = keyof typeof inks;
export type Shape = 'Rectangle' | 'Ellipse';
export type Plate = SelectionBox & {
  label: string;
  ink: Ink;
  unfilled?: boolean;
  stroke?: Ink;
  strokeWidth?: number;
  round?: boolean;
  shape?: Shape;
  scale?: number;
  art: ReactNode;
};
export type Artwork = Record<string, Plate>;
export type PosterText = {
  font: FontSettings;
  title: string;
  artist: string;
  venue: string;
  date: string;
  time: string;
};
export type Poster = LayerListState & { art: Artwork; text: PosterText; inks: typeof inks };

export const titleRanges = {
  fontSize: { min: 36, max: 156, step: 1 },
  letterSpacing: { min: -2, max: 8, step: 0.5 },
};

const titleFont = `900 ${titleRanges.fontSize.max}px "Mona Sans", sans-serif`;

function Headline({ title, font }: Pick<PosterText, 'title' | 'font'>) {
  const [loaded, setLoaded] = useState(() => document.fonts.check(titleFont));
  useEffect(() => {
    if (!loaded) void document.fonts.ready.then(() => setLoaded(true));
  }, [loaded]);

  // Fit the largest setting for this title so resizing and tracking remain independent.
  const context = document.createElement('canvas').getContext('2d')!;
  const size = titleRanges.fontSize.max;
  context.font = titleFont;
  const {
    actualBoundingBoxAscent: top,
    actualBoundingBoxDescent: bottom,
    width,
  } = context.measureText(title);
  const widest = width + Array.from(title).length * titleRanges.letterSpacing.max;
  const scale = Math.min(1, 116 / (top + bottom || 1), 425 / (widest || 1));
  return (
    <text
      transform={`translate(0 64) scale(${scale})`}
      y={((top - bottom) * font.fontSize) / (2 * size)}
      {...font}
    >
      {title}
    </text>
  );
}

function ShowLine({ left, right, small }: { left: string; right: string; small?: boolean }) {
  const size = small ? 15 : 24;
  const spacing = small ? 2 : 0;
  const context = document.createElement('canvas').getContext('2d')!;
  context.font = `700 ${size}px "Mona Sans", sans-serif`;
  const measure = (value: string) => context.measureText(value).width + spacing * value.length;
  const widths = [measure(left), measure(right)];
  // Reserve a 16-unit gap and let the longer entry use any space its neighbour leaves.
  const available = left && right ? 408 : 424;
  return (
    <g fontWeight="700" letterSpacing={spacing}>
      {[left, right].map((value, i) => {
        const limit = available - Math.min(available / 2, widths[1 - i]);
        const width = Math.min(widths[i], limit);
        return (
          <text
            key={i}
            x={i ? 424 - width : 0}
            y={small ? 55 : 29}
            fontSize={size * Math.max(0.65, width / (widths[i] || 1))}
            textLength={width}
            lengthAdjust="spacingAndGlyphs"
          >
            {value}
          </text>
        );
      })}
    </g>
  );
}

function billing({ artist, venue, date, time }: PosterText) {
  return (
    <g>
      <path d="M0 0h424v3H0z" />
      <ShowLine left={artist} right={date} />
      <ShowLine left={venue} right={time} small />
    </g>
  );
}

export function changeText<K extends keyof PosterText>(
  poster: Poster,
  field: K,
  value: PosterText[K],
) {
  const text = { ...poster.text, [field]: value };
  const id = field === 'title' || field === 'font' ? 'title' : 'billing';
  const plate = {
    ...poster.art[id],
    art: id === 'title' ? <Headline title={text.title} font={text.font} /> : billing(text),
  };
  return updateArtwork({ ...poster, text }, { ...poster.art, [id]: plate }, [id]);
}

export function updateArtwork(poster: Poster, art: Artwork, ids: string[]) {
  function update(items: Poster['items']): Poster['items'] {
    return items.map((item) =>
      item.children
        ? { ...item, children: update(item.children) }
        : ids.includes(item.id)
          ? { ...item, thumbnail: thumbnail(art[item.id], poster.inks) }
          : item,
    );
  }
  return { ...poster, art, items: update(poster.items) };
}

export function changeInk(poster: Poster, ink: Ink, color: string) {
  if (poster.inks[ink].toLowerCase() === color.toLowerCase()) return poster;
  const inks = { ...poster.inks, [ink]: color };
  // Swatch changes also affect outlines and thumbnail backgrounds.
  return updateArtwork({ ...poster, inks }, poster.art, Object.keys(poster.art));
}

function moon(label: string, x: number, y: number, radius: number): Plate {
  return {
    label,
    ink: 'Carbon',
    stroke: 'Cream',
    x,
    y,
    round: true,
    width: radius * 2,
    height: radius * 2,
    art: <circle cx={radius} cy={radius} r={radius - 2} strokeWidth="4" />,
  };
}

function concert(orbit: boolean): Poster {
  const ink = orbit ? 'Carbon' : 'Cream';
  const text = {
    font: { fontSize: titleRanges.fontSize.max, fontWeight: 900, letterSpacing: 0 },
    title: orbit ? 'Orbit' : 'Drift',
    artist: orbit ? 'Ada Sola Trio' : 'Tess Vale Quartet',
    venue: 'SILT HALL / SPRING SERIES',
    date: orbit ? '08 MAY' : '15 MAY',
    time: '20:00',
  };
  const art: Artwork = {
    ...(orbit && {
      io: moon('Io', 52, 200, 21),
      europa: moon('Europa', 167, 274, 16),
      ganymede: moon('Ganymede', 356, 439, 30),
    }),
    title: {
      label: 'Title',
      ink,
      x: 24,
      y: 20,
      width: 432,
      height: 128,
      art: <Headline title={text.title} font={text.font} />,
    },
    billing: {
      label: 'Show details',
      ink,
      x: 28,
      y: 558,
      width: 424,
      height: 58,
      art: billing(text),
    },
    lines: orbit
      ? {
          label: 'Rings',
          ink,
          x: 0,
          y: 160,
          width: 480,
          height: 376,
          art: (
            <g fill="none" stroke="currentColor" strokeWidth="5" transform="rotate(-32 240 188)">
              {Array.from({ length: 14 }, (_, i) => (
                <ellipse key={i} cx="240" cy="188" rx={328 - i * 13} ry={109 - i * 7} />
              ))}
            </g>
          ),
        }
      : {
          label: 'Waves',
          ink: 'Lilac',
          x: 0,
          y: 194,
          width: 480,
          height: 342,
          art: (
            <g stroke="currentColor" fill="none" strokeWidth="6">
              {Array.from({ length: 22 }, (_, i) => (
                <path
                  key={i}
                  d={`M-8 ${i * 14 + 25} C160 ${i * 6 - 90} 285 ${i * 5 + 375} 488 ${i * 14 + 10}`}
                />
              ))}
            </g>
          ),
        },
    disc: {
      label: orbit ? 'Planet' : 'Sun',
      ink: orbit ? 'Poppy' : 'Lemon',
      x: orbit ? 65 : 213,
      y: orbit ? 176 : 164,
      round: true,
      width: orbit ? 350 : 220,
      height: orbit ? 350 : 220,
      art: orbit ? <circle cx="175" cy="175" r="175" /> : <circle cx="110" cy="110" r="110" />,
    },
    paper: {
      label: 'Paper',
      ink: orbit ? 'Cream' : 'Cobalt',
      x: 0,
      y: 0,
      width: 480,
      height: 640,
      art: <rect width="480" height="640" />,
    },
  };
  return {
    art,
    text,
    inks,
    items: Object.entries(art).map(([id, plate]) => ({
      id,
      label: plate.label,
      locked: id === 'paper',
      thumbnail: thumbnail(plate, inks),
    })),
    selectedIds: orbit ? ['io', 'europa', 'ganymede'] : ['disc'],
  };
}

export function paintAttributes(plate: Plate, inks: Poster['inks']) {
  const { ink, unfilled, stroke, strokeWidth, scale = 1 } = plate;
  return {
    color: inks[ink],
    fill: unfilled ? 'none' : 'currentColor',
    stroke: stroke && inks[stroke],
    strokeWidth: stroke && strokeWidth ? strokeWidth / scale : undefined,
  };
}

function thumbnail(plate: Plate, inks: Poster['inks']) {
  const { width, height, ink, stroke, unfilled, art, scale = 1 } = plate;
  const paint = paintAttributes(plate, inks);
  const line = paint.strokeWidth ?? 0;
  const background = (unfilled ? stroke : ink) === 'Carbon' ? inks.Cream : inks.Carbon;
  return (
    <svg
      viewBox={[-line / 2, -line / 2, width / scale + line, height / scale + line].join(' ')}
      {...paint}
      style={{ background }}
    >
      {art}
    </svg>
  );
}

export const concerts: Record<string, Poster> = { Orbit: concert(true), Drift: concert(false) };

export function layers({ items, selectedIds }: LayerListState) {
  function visit(
    level: typeof items,
    selected?: string,
    locked = false,
    hidden = false,
  ): { id: string; selected: string | undefined; locked: boolean; hidden: boolean }[] {
    return level.flatMap((item) => {
      const active = selected ?? (selectedIds.includes(item.id) ? item.id : undefined);
      const fixed = locked || !!item.locked;
      const invisible = hidden || !!item.hidden;
      return item.children
        ? visit(item.children, active, fixed, invisible)
        : [{ id: item.id, selected: active, locked: fixed, hidden: invisible }];
    });
  }
  return visit(items);
}

export function shapeArt(shape: Shape, { width, height }: SelectionBox) {
  return shape === 'Rectangle' ? (
    <rect width={width} height={height} />
  ) : (
    <ellipse cx={width / 2} cy={height / 2} rx={width / 2} ry={height / 2} />
  );
}

function nextLayer(type: Shape | 'Group', used: Set<string>) {
  const prefix = type === 'Group' ? 'group-' : type;
  let number = 1;
  while (used.has(prefix + number)) number++;
  const id = prefix + number;
  used.add(id);
  return { id, label: type + ' ' + number };
}

export function addShape(poster: Poster, shape: Shape, ink: Ink, box: SelectionBox) {
  const { id, label } = nextLayer(shape, new Set(Object.keys(poster.art)));
  const plate = { ...box, label, ink, shape, art: shapeArt(shape, box) };
  const layer = { id, label, thumbnail: thumbnail(plate, poster.inks) };
  return {
    ...poster,
    art: { ...poster.art, [id]: plate },
    items: [layer, ...poster.items],
    selectedIds: [id],
  };
}

export function shapePaint(plate: Plate): ShapePaint {
  return {
    fill: plate.unfilled ? null : plate.ink,
    stroke: plate.stroke ?? null,
    strokeWidth: plate.strokeWidth ?? 4,
  };
}

export function changePaint(poster: Poster, id: string, value: ShapePaint) {
  const plate = poster.art[id];
  const before = shapePaint(plate);
  if (
    before.fill === value.fill &&
    before.stroke === value.stroke &&
    before.strokeWidth === value.strokeWidth
  )
    return poster;
  const next = {
    ...plate,
    unfilled: value.fill === null,
    ink: (value.fill ?? plate.ink) as Ink,
    stroke: (value.stroke ?? undefined) as Ink | undefined,
    strokeWidth: value.strokeWidth,
  };
  return updateArtwork(poster, { ...poster.art, [id]: next }, [id]);
}

export function editableShapes(poster: Poster) {
  const selected = layers(poster).filter((layer) => layer.selected);
  if (selected.some(({ id, locked }) => locked || !poster.art[id].shape)) return [];
  return selected.map(({ id }) => id);
}

function copyOffset(before: number, after: number) {
  if (after >= 16) return 16;
  if (before > after) return -Math.min(16, Math.max(0, before));
  return Math.max(0, after);
}

export function duplicateShapes(poster: Poster, ids: string[]): Poster {
  const bounds = extent(ids.map((id) => poster.art[id]));
  const dx = copyOffset(bounds.x, 480 - bounds.x - bounds.width);
  const dy = copyOffset(bounds.y, 640 - bounds.y - bounds.height);
  const art = { ...poster.art };
  function layerIds(items: Poster['items']): string[] {
    return items.flatMap(({ id, children }) => (children ? [id, ...layerIds(children)] : [id]));
  }
  const used = new Set(layerIds(poster.items));
  function copy(item: LayerListItem): LayerListItem {
    if (item.children) {
      return { ...item, ...nextLayer('Group', used), children: item.children.map(copy) };
    }
    const source = poster.art[item.id];
    const { id, label } = nextLayer(source.shape!, used);
    art[id] = { ...source, label, x: source.x + dx, y: source.y + dy };
    return { ...item, id, label };
  }

  const selectedIds: string[] = [];
  function insert(items: Poster['items']): Poster['items'] {
    const selected = items.filter((item) => poster.selectedIds.includes(item.id));
    if (!selected.length) {
      return items.map((item) =>
        item.children ? { ...item, children: insert(item.children) } : item,
      );
    }
    const copies = selected.map(copy);
    selectedIds.push(...copies.map((item) => item.id));
    const next = [...items];
    next.splice(items.indexOf(selected[0]), 0, ...copies);
    return next;
  }
  return { ...poster, art, items: insert(poster.items), selectedIds };
}

export function removeShapes(poster: Poster, ids: string[]): Poster {
  const art = { ...poster.art };
  for (const id of ids) delete art[id];
  function prune(items: Poster['items']): Poster['items'] {
    return items.flatMap((item) => {
      if (!item.children) return art[item.id] ? [item] : [];
      const children = prune(item.children);
      return children.length ? [{ ...item, children }] : [];
    });
  }
  return { ...poster, art, items: prune(poster.items), selectedIds: [] };
}

export function selectionBounds(poster: Poster) {
  const stack = layers(poster);
  return poster.selectedIds.flatMap((id) => {
    const members = stack.filter((layer) => layer.selected === id);
    const visibleIds = members.filter((layer) => !layer.hidden).map((layer) => layer.id);
    if (!visibleIds.length) return [];
    return [
      {
        id,
        visibleIds,
        ...extent(visibleIds.map((key) => poster.art[key])),
        // Hidden members travel with the group so showing them restores the composition.
        ids: members.map((layer) => layer.id),
        locked: members.some((layer) => layer.locked),
      },
    ];
  });
}

export const operations = {
  left: ['x', 0, 'Align left edges'],
  centerX: ['x', 0.5, 'Align horizontal centers'],
  right: ['x', 1, 'Align right edges'],
  spaceX: ['x', 'space', 'Distribute horizontally'],
  top: ['y', 0, 'Align top edges'],
  centerY: ['y', 0.5, 'Align vertical centers'],
  bottom: ['y', 1, 'Align bottom edges'],
  spaceY: ['y', 'space', 'Distribute vertically'],
} as const;

export function arrange(
  poster: Poster,
  selection: ReturnType<typeof selectionBounds>,
  command: AlignmentCommand,
) {
  const [axis, anchor] = operations[command];
  if (selection.length < (anchor === 'space' ? 3 : 2) || selection.some((box) => box.locked))
    return;
  const size = axis === 'x' ? 'width' : 'height';
  const boxes = [...selection].sort((a, b) => a[axis] - b[axis]);
  const start = boxes[0][axis];
  const span = Math.max(...boxes.map((box) => box[axis] + box[size])) - start;
  const gap = (span - boxes.reduce((sum, box) => sum + box[size], 0)) / (boxes.length - 1);
  if (anchor === 'space' && gap < 0) return;

  const art = { ...poster.art };
  let cursor = start;
  let changed = false;
  for (const box of boxes) {
    const position = anchor === 'space' ? cursor : start + (span - box[size]) * anchor;
    cursor += box[size] + gap;
    const delta = position - box[axis];
    if (Math.abs(delta) < 1e-8) continue;
    changed = true;
    for (const id of box.ids) art[id] = { ...art[id], [axis]: art[id][axis] + delta };
  }
  if (changed) return { ...poster, art };
}
