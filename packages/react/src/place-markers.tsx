'use client';

import {
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from 'react';
import { CanvasViewContext } from './canvas-view.js';
import { groupPlaces, separatePlaces, type PlaceGroup } from './place-groups.js';
import type { MapPlace, PlaceCategory } from './place-list.js';

export type MarkerLabels = {
  marker: (name: string, category: string) => string;
  group: (names: readonly string[]) => string;
  more: (name: string, others: number) => string;
};

type MarkerProps = {
  width: number;
  height: number;
  places: readonly MapPlace[];
  categories: readonly PlaceCategory[];
  value: string | null;
  labels: MarkerLabels;
  sheet: RefObject<HTMLDialogElement | null>;
  sheetHeight: number;
  onPick: (id: string) => void;
};

type Area = { x: number; y: number; width: number; height: number };
type Group = PlaceGroup<MapPlace>;

const usable = 96;
// Room beside and below a marker for its name.
const nameRoom = { x: 92, y: 60 };

const clamp = (value: number, limit: number) =>
  Math.max(-Math.max(0, limit), Math.min(Math.max(0, limit), value));

type Target = Area & { radius: number; scale: number };

/** Keeps the target visible and avoids empty space beyond the drawing after a zoom. */
function settle(target: Target, size: number, area: number, axis: 'x' | 'y', current?: number) {
  const offset = (target[axis] - size / 2) * target.scale;
  const center = current ?? clamp(-offset, (size * target.scale - area) / 2);
  const span = (axis === 'x' ? target.width : target.height) * target.scale;
  const names = target.radius && axis === 'x' ? 172 : nameRoom[axis];
  return clamp(center + offset, area / 2 - span / 2 - target.radius - names);
}

/** The part of the map that neither the page edge nor the sheet covers. */
function visibleArea(root: HTMLElement, sheet: HTMLDialogElement | null): Area | null {
  const viewport = root.closest<HTMLElement>('.s2g-zoomable-canvas-viewport')!;
  const limit = sheet?.open ? window.innerHeight - sheet.offsetHeight : window.innerHeight;
  function measure() {
    const rect = viewport.getBoundingClientRect();
    const top = Math.max(0, rect.top);
    return { rect, top, height: Math.min(rect.bottom, limit) - top };
  }
  let area = measure();
  if (area.height < usable && sheet?.open) {
    if (limit < usable) return null;
    viewport.scrollIntoView({ block: 'start' });
    area = measure();
  }
  const { rect } = area;
  const whole = area.height < usable && !sheet?.open;
  const top = whole ? rect.top : area.top;
  const height = whole ? rect.height : area.height;
  const middle = rect.top + rect.height / 2;
  return { x: 0, y: top + height / 2 - middle, width: rect.width, height };
}

function useMarkers({ width, height, places, value, sheet, sheetHeight }: MarkerProps) {
  const canvas = useContext(CanvasViewContext)!;
  const { view, bounds, fitScale } = canvas;
  const root = useRef<HTMLDivElement>(null);
  const [opened, setOpened] = useState<readonly string[]>([]);
  const focus = useRef<string>(undefined);
  const groups = groupPlaces(places, view.scale, opened);
  const selected = places.find(({ id }) => id === value);
  const ready = bounds.width > 0;

  const separate = (members: readonly MapPlace[], room: Area) =>
    separatePlaces(places, members, {
      scale: view.scale,
      // Beyond this, a drawing loses its landmarks. Spread the places instead.
      limit: Math.max(view.scale, Math.min(8, fitScale * 6)),
      room,
    });

  function go(target: ReturnType<typeof separate>, area: Area) {
    setOpened(target.opened);
    canvas.show(target, target.scale, {
      x: area.x + settle(target, width, area.width, 'x'),
      y: area.y + settle(target, height, area.height, 'y'),
    });
  }

  function reveal() {
    const area = ready && selected && visibleArea(root.current!, sheet.current);
    if (!area) return;
    const group = groups.find((item) => item.places.includes(selected))!;
    const alone = group.places.length === 1 || group.radius > 0;
    if (!alone) return go(separate([selected], area), area);
    const here = { ...group, width: 0, height: 0, scale: view.scale };
    const from = { x: view.x - area.x, y: view.y - area.y };
    const x = settle(here, width, area.width, 'x', from.x);
    const y = settle(here, height, area.height, 'y', from.y);
    const moved =
      Math.abs(x - from.x - (group.x - width / 2) * view.scale) +
      Math.abs(y - from.y - (group.y - height / 2) * view.scale);
    if (moved > 1) canvas.show(group, view.scale, { x: x + area.x, y: y + area.y });
  }

  // Selecting in the list or outside the component moves the map as well.
  useEffect(reveal, [selected?.id, ready, sheetHeight]);

  const matches = places.map(({ id }) => id).join('\n');
  useEffect(() => {
    const inView = ({ x, y }: MapPlace) =>
      Math.abs(view.x + (x - width / 2) * view.scale) < bounds.width / 2 &&
      Math.abs(view.y + (y - height / 2) * view.scale) < bounds.height / 2;
    if (ready && places.length && !places.some(inView)) canvas.fit();
  }, [matches]);

  useLayoutEffect(() => {
    const id = focus.current;
    const group = id && groups.find((item) => item.places.some((place) => place.id === id));
    if (!group) return;
    const single = group.places.length === 1 || group.radius > 0;
    const key = CSS.escape(single ? id : group.places[0].id);
    const name = single ? 'place' : 'group';
    root.current!.querySelector<HTMLElement>(`[data-${name}="${key}"]`)?.focus();
    focus.current = undefined;
  });

  function open(group: Group) {
    const area = visibleArea(root.current!, sheet.current);
    if (!area) return;
    focus.current = group.places[0].id;
    go(separate(group.places, area), area);
  }

  function close(group: Group) {
    focus.current = group.places[0].id;
    setOpened([]);
  }

  return { root, scale: view.scale, groups, open, close };
}

function ring(index: number, count: number, radius: number) {
  const angle = (index / count) * 2 * Math.PI - (count === 2 ? Math.PI : Math.PI / 2);
  return { x: Math.round(Math.cos(angle) * radius), y: Math.round(Math.sin(angle) * radius) };
}

// Rough text width, enough to tell whether two names would meet.
const nameWidth = ({ places }: Group) =>
  places.length > 1 ? 44 : Math.max(44, Math.min(176, places[0].name.length * 7 + 20));

function hasNameRoom(group: Group, groups: readonly Group[], scale: number) {
  return groups.every(
    (other) =>
      other === group ||
      Math.abs(other.x - group.x) * scale > (nameWidth(group) + nameWidth(other)) / 2 + 8 ||
      Math.abs(other.y - group.y) * scale > 72 + other.radius,
  );
}

function nameSide({ x, y }: { x: number; y: number }) {
  if (!x && !y) return 'below';
  if (Math.abs(x) > Math.abs(y) / 2) return x < 0 ? 'left' : 'right';
  return y < 0 ? 'above' : 'below';
}

function Marker({
  place,
  named,
  offset = { x: 0, y: 0 },
  ...props
}: Pick<MarkerProps, 'categories' | 'value' | 'labels' | 'onPick'> & {
  place: MapPlace;
  named: boolean;
  offset?: { x: number; y: number };
}) {
  const category = props.categories.find(({ id }) => id === place.category);
  return (
    <button
      type="button"
      data-place={place.id}
      data-named={named || undefined}
      data-side={nameSide(offset)}
      style={{ left: offset.x, top: offset.y }}
      aria-label={props.labels.marker(place.name, category?.label ?? '')}
      aria-pressed={place.id === props.value}
      onClick={() => props.onPick(place.id)}
    >
      <span data-symbol="">{category?.icon}</span>
      <bdi data-name="">{place.name}</bdi>
    </button>
  );
}

export function PlaceMarkers(props: MarkerProps) {
  const { value, labels } = props;
  const { root, scale, groups, open, close } = useMarkers(props);
  return (
    <div ref={root} data-markers="">
      {groups.map((group) => {
        const { places, radius, x, y } = group;
        const selected = places.find(({ id }) => id === value);
        const style = { left: x, top: y, '--_radius': radius + 'px' } as CSSProperties;
        if (radius) {
          return (
            <div
              key={'fan ' + places[0].id}
              data-fan=""
              style={style}
              onKeyDown={(event) => {
                if (event.key !== 'Escape') return;
                event.preventDefault();
                event.stopPropagation();
                close(group);
              }}
            >
              {places.map((place, index) => {
                const offset = ring(index, places.length, radius);
                return <Marker key={place.id} {...props} named place={place} offset={offset} />;
              })}
            </div>
          );
        }
        return (
          <div key={places[0].id} style={style}>
            {places.length === 1 ? (
              <Marker {...props} place={places[0]} named={hasNameRoom(group, groups, scale)} />
            ) : (
              <button
                type="button"
                data-group={places[0].id}
                data-selected={selected && ''}
                aria-label={labels.group(places.map(({ name }) => name))}
                onClick={() => open(group)}
              >
                <span data-symbol="">{places.length}</span>
                {selected && (
                  <bdi data-name="">{labels.more(selected.name, places.length - 1)}</bdi>
                )}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
