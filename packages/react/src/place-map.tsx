'use client';

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import { BottomSheet } from './bottom-sheet.js';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { EmptyState } from './empty-state.js';
import { PlaceList, type MapPlace, type PlaceCategory } from './place-list.js';
import { PlaceMarkers, type MarkerLabels } from './place-markers.js';
import { SearchField } from './search-field.js';
import { SegmentedControl } from './segmented-control.js';
import { ZoomableCanvas, type ZoomableCanvasProps } from './zoomable-canvas.js';
import { useTexts } from './language.js';

export type { MapPlace, PlaceCategory } from './place-list.js';

export type PlaceMapLabels = MarkerLabels & {
  search: string;
  categories: string;
  all: string;
  list: string;
  count: (places: number) => string;
  openList: (places: number) => string;
  empty: string;
  emptyHint: (query: string, category?: string) => string;
  reset: string;
  gesture: string;
  sheet: { expandLabel?: string; collapseLabel?: string; closeLabel?: string };
  canvas: ZoomableCanvasProps['labels'];
};

const countTexts = (places: number) => (places === 1 ? '1 place' : `${places} places`);

export const placeMapTexts: PlaceMapLabels = {
  marker: (name, category) => (category ? `${name}, ${category}` : name),
  group: (names) => `Show ${countTexts(names.length)}: ${names.join(', ')}`,
  more: (name, others) => `${name} +${others}`,
  search: 'Search places',
  categories: 'Category',
  all: 'All',
  list: 'Places',
  count: countTexts,
  openList: (places) =>
    places === 1 ? 'Show the place in a list' : `List all ${countTexts(places)}`,
  empty: 'No places found',
  emptyHint: (query, category) =>
    [query && `No match for “${query}”`, category && `in ${category}`].filter(Boolean).join(' ') ||
    'No place matches the current filters',
  reset: 'Show all places',
  gesture: 'Use two fingers to move the map.',
  sheet: {},
  canvas: { fit: 'Whole map' },
};

export type PlaceMapProps = Omit<ControlProps<'div'>, 'onReset'> & {
  label: string;
  width: number;
  height: number;
  places: readonly MapPlace[];
  categories: readonly PlaceCategory[];
  value: string | null;
  onValueChange: (id: string | null) => void;
  /** Further filters. Pass only the places that match them. */
  filters?: ReactNode;
  onFiltersReset?: () => void;
  view?: 'auto' | 'split' | 'sheet';
  labels?: Partial<PlaceMapLabels>;
};

// Below this width, a list beside the map leaves too little of the drawing.
const splitWidth = 704;

function useCompact(root: RefObject<HTMLDivElement | null>, view: PlaceMapProps['view']) {
  const [narrow, setNarrow] = useState(false);
  useLayoutEffect(() => {
    const node = root.current!;
    const measure = () => node.clientWidth && setNarrow(node.clientWidth < splitWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [root]);
  return view === 'auto' ? narrow : view === 'sheet';
}

const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

function useMatches({
  places,
  categories,
  onFiltersReset,
}: Pick<PlaceMapProps, 'places' | 'categories' | 'onFiltersReset'>) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const words = plain(query).split(/\s+/).filter(Boolean);
  const matches = places.filter((place) => {
    if (category && place.category !== category) return false;
    const label = categories.find(({ id }) => id === place.category)?.label ?? '';
    const text = plain([place.name, label, place.keywords ?? ''].join(' '));
    return words.every((word) => text.includes(word));
  });
  function reset() {
    setQuery('');
    setCategory('');
    onFiltersReset?.();
  }
  return { query, setQuery, category, setCategory, matches, reset };
}

function useSheet(compact: boolean, root: RefObject<HTMLDivElement | null>) {
  const sheet = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [height, setHeight] = useState(0);
  const focusRow = useRef<string>(undefined);
  const outside = useRef<{ x: number; y: number }>(undefined);

  useEffect(() => {
    if (!compact) return setHeight(0);
    const observer = new ResizeObserver(() => setHeight(sheet.current?.offsetHeight ?? 0));
    observer.observe(sheet.current!);
    return () => observer.disconnect();
  }, [compact]);

  useLayoutEffect(() => {
    if (!focusRow.current) return;
    const row = `[data-row="${CSS.escape(focusRow.current)}"]`;
    sheet.current?.querySelector<HTMLElement>(row)?.focus({ preventScroll: true });
    focusRow.current = undefined;
  });

  function open(id?: string) {
    outside.current = undefined;
    focusRow.current = id;
    setExpanded(false);
    if (!sheet.current?.open) sheet.current?.showModal();
    setHeight(sheet.current?.offsetHeight ?? 0);
  }

  function onClose() {
    const marker = '[data-place][aria-pressed="true"]';
    const target = root.current!.querySelector<HTMLElement>(marker) ?? openButton(root);
    target?.focus({ preventScroll: true });
    // A tap on another marker beside the sheet selects it right away.
    const { x, y } = outside.current ?? { x: -1, y: -1 };
    const hit = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-place], [data-group]');
    if (hit && root.current!.contains(hit)) hit.click();
    outside.current = undefined;
  }

  const events = {
    onClose,
    onPointerDown(event: { target: unknown; clientX: number; clientY: number }) {
      const beside = event.target === sheet.current;
      outside.current = beside ? { x: event.clientX, y: event.clientY } : undefined;
    },
    onKeyDown: () => (outside.current = undefined),
  };
  return {
    ref: sheet,
    height,
    open,
    props: { expanded, onExpandedChange: setExpanded, ...events },
  };
}

const openButton = (root: RefObject<HTMLDivElement | null>) =>
  root.current!.querySelector<HTMLElement>('[data-open-list]');

type ToolbarProps = Pick<PlaceMapProps, 'categories' | 'filters'> & {
  search: ReturnType<typeof useMatches>;
  field: RefObject<HTMLInputElement | null>;
  labels: PlaceMapLabels;
};

function Toolbar({ categories, filters, search, field, labels }: ToolbarProps) {
  const items = categories.map(({ id, label, icon }) => ({
    value: id,
    label: (
      <>
        {icon}
        {label}
      </>
    ),
  }));
  return (
    <div data-tools="">
      <SearchField
        ref={field}
        aria-label={labels.search}
        placeholder={labels.search}
        value={search.query}
        onChange={(event) => search.setQuery(event.currentTarget.value)}
      />
      {categories.length > 1 && (
        <SegmentedControl
          label={labels.categories}
          value={search.category}
          items={[{ value: '', label: labels.all }, ...items]}
          onValueChange={search.setCategory}
        />
      )}
      {filters && <div data-filters="">{filters}</div>}
      <span role="status">{labels.count(search.matches.length)}</span>
    </div>
  );
}

export const PlaceMap = forwardRef<HTMLDivElement, PlaceMapProps>(function PlaceMap(props, ref) {
  const { label, width, height, places, categories, value, onValueChange, ...rest } = props;
  const {
    filters,
    onFiltersReset,
    view = 'auto',
    labels: custom,
    className,
    children,
    ...root
  } = rest;
  const labels = useTexts('PlaceMap', placeMapTexts, custom);
  const node = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => node.current!, []);
  const field = useRef<HTMLInputElement>(null);
  const compact = useCompact(node, view);
  const search = useMatches({ places, categories, onFiltersReset });
  const sheet = useSheet(compact, node);
  const { matches } = search;

  function pick(id: string) {
    onValueChange(id);
    if (compact) sheet.open(id);
  }

  const list = matches.length ? (
    <PlaceList
      {...{ label: labels.list, places: matches, categories, value }}
      visible={!compact || sheet.height > 0}
      onPick={(id) => {
        onValueChange(id);
        if (id) sheet.props.onExpandedChange(false);
      }}
    />
  ) : (
    <EmptyState
      compact
      heading={labels.empty}
      headingAs="h3"
      description={labels.emptyHint(
        search.query.trim(),
        categories.find(({ id }) => id === search.category)?.label,
      )}
      action={
        <Button
          onClick={() => {
            search.reset();
            field.current?.focus();
          }}
        >
          {labels.reset}
        </Button>
      }
    />
  );

  return (
    <div
      {...root}
      ref={node}
      className={classes('s2g-place-map', className)}
      data-view={compact ? 'sheet' : 'split'}
    >
      <Toolbar {...{ categories, filters, search, field, labels }} />
      {!compact && (
        <div data-panel="">
          <div data-list="">{list}</div>
        </div>
      )}
      <div data-map="" style={{ '--_ratio': height / width } as object}>
        <ZoomableCanvas
          {...{ label, width, height }}
          pageScroll
          labels={{ ...placeMapTexts.canvas, ...labels.canvas }}
        >
          {children}
          <PlaceMarkers
            {...{ width, height, places: matches, categories, value, labels }}
            sheet={sheet.ref}
            sheetHeight={sheet.height}
            onPick={pick}
          />
        </ZoomableCanvas>
        <p data-gesture="">{labels.gesture}</p>
      </div>
      {compact &&
        (matches.length ? (
          <Button data-open-list="" onClick={() => sheet.open(value ?? undefined)}>
            {labels.openList(matches.length)}
          </Button>
        ) : (
          list
        ))}
      {compact && (
        <BottomSheet
          ref={sheet.ref}
          heading={labels.count(matches.length)}
          {...labels.sheet}
          {...sheet.props}
        >
          {matches.length > 0 && list}
        </BottomSheet>
      )}
    </div>
  );
});
