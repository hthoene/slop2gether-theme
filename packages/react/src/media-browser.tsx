'use client';

import { forwardRef, useState, type ReactNode } from 'react';
import { Checkbox } from './checkbox.js';
import { classes, type ControlProps } from './control.js';
import { SearchField } from './search-field.js';
import { SegmentedControl } from './segmented-control.js';
import { useTexts } from './language.js';

export type MediaBrowserItem = {
  id: string;
  name: string;
  thumbnail: ReactNode;
  format: string;
  details: string;
  duration: string;
};

export const mediaBrowserTexts = {
  label: 'Project media',
  search: 'Search files and metadata',
  clear: 'Clear search',
  view: 'Media view',
  grid: 'Grid',
  list: 'List',
  select: 'Select visible',
  name: 'File',
  format: 'Format',
  details: 'Details',
  duration: 'Duration',
  empty: 'No project files',
  noMatches: 'No matches. Try another name or format.',
  summary: (visible: number, selected: number, hidden: number) => {
    const files = visible === 1 ? '1 file' : `${visible} files`;
    const selection = hidden ? `${selected} selected (${hidden} hidden)` : `${selected} selected`;
    return `${files} · ${selection}`;
  },
};

export type MediaBrowserProps = Omit<ControlProps<'div'>, 'children' | 'role'> & {
  items: readonly MediaBrowserItem[];
  selectedIds: readonly string[];
  onSelectionChange: (ids: string[]) => void;
  defaultView?: 'grid' | 'list';
  labels?: Partial<typeof mediaBrowserTexts>;
};

function ViewIcon({ list = false }: { list?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" stroke="currentColor" fill="none" strokeWidth="1.5">
      <path
        d={
          list
            ? 'M1 3h2m2 0h10M1 8h2m2 0h10M1 13h2m2 0h10'
            : 'M1.5 1.5h5v5h-5zM9.5 1.5h5v5h-5zM1.5 9.5h5v5h-5zM9.5 9.5h5v5h-5z'
        }
      />
    </svg>
  );
}

function MediaTools({
  copy,
  query,
  onSearch,
  view,
  onViewChange,
}: {
  copy: typeof mediaBrowserTexts;
  query: string;
  onSearch: (query: string) => void;
  view: string;
  onViewChange: (view: string) => void;
}) {
  return (
    <div className="s2g-media-tools">
      <SearchField
        aria-label={copy.search}
        placeholder={copy.search}
        clearLabel={copy.clear}
        value={query}
        onChange={(event) => onSearch(event.currentTarget.value)}
      />
      <SegmentedControl
        label={copy.view}
        value={view}
        onValueChange={onViewChange}
        items={[
          {
            value: 'grid',
            label: (
              <>
                <ViewIcon />
                {copy.grid}
              </>
            ),
          },
          {
            value: 'list',
            label: (
              <>
                <ViewIcon list />
                {copy.list}
              </>
            ),
          },
        ]}
      />
    </div>
  );
}

function MediaFiles({
  files,
  view,
  copy,
  selected,
  toggle,
}: {
  files: readonly MediaBrowserItem[];
  view: string;
  copy: typeof mediaBrowserTexts;
  selected: ReadonlySet<string>;
  toggle: (files: readonly MediaBrowserItem[], include: boolean) => void;
}) {
  return (
    <div className="s2g-media-files" data-view={view}>
      <div className="s2g-media-head" aria-hidden="true">
        <span>{copy.name}</span>
        <span>{copy.format}</span>
        <span>{copy.details}</span>
        <span>{copy.duration}</span>
      </div>
      {files.map((item) => (
        <label key={item.id}>
          <Checkbox
            checked={selected.has(item.id)}
            onChange={(event) => toggle([item], event.currentTarget.checked)}
          />
          <span className="s2g-media-preview" aria-hidden="true">
            {item.thumbnail}
          </span>
          <bdi>{item.name}</bdi>
          <span className="s2g-media-format">{item.format}</span>
          <span className="s2g-media-details">{item.details}</span>
          <span className="s2g-media-duration">{item.duration}</span>
        </label>
      ))}
    </div>
  );
}

function matches(item: MediaBrowserItem, words: string[]) {
  const text = [item.name, item.format, item.details, item.duration].join(' ').toLowerCase();
  return words.every((word) => text.includes(word));
}

function selection(
  visible: readonly MediaBrowserItem[],
  selectedIds: readonly string[],
  onSelectionChange: MediaBrowserProps['onSelectionChange'],
) {
  const selected = new Set(selectedIds);
  const checked = visible.filter((item) => selected.has(item.id)).length;

  function toggle(files: readonly MediaBrowserItem[], include: boolean) {
    const next = new Set(selected);
    for (const { id } of files) {
      if (include) next.add(id);
      else next.delete(id);
    }
    onSelectionChange([...next]);
  }

  return { selected, checked, toggle };
}

export const MediaBrowser = forwardRef<HTMLDivElement, MediaBrowserProps>(function MediaBrowser(
  { items, selectedIds, onSelectionChange, defaultView = 'grid', labels, className, ...props },
  ref,
) {
  const copy = useTexts('MediaBrowser', mediaBrowserTexts, labels);
  const [query, setQuery] = useState('');
  const [view, setView] = useState<string>(defaultView);
  const words = query.toLowerCase().match(/\S+/g);
  const visible = words ? items.filter((item) => matches(item, words)) : items;
  const { selected, checked, toggle } = selection(visible, selectedIds, onSelectionChange);

  return (
    <div
      aria-label={copy.label}
      {...props}
      ref={ref}
      role="group"
      className={classes('s2g-media-browser', className)}
    >
      <MediaTools
        copy={copy}
        query={query}
        onSearch={setQuery}
        view={view}
        onViewChange={setView}
      />
      <div className="s2g-media-selection">
        <label>
          <Checkbox
            disabled={!visible.length}
            checked={!!visible.length && checked === visible.length}
            indeterminate={checked > 0 && checked < visible.length}
            onChange={(event) => toggle(visible, event.currentTarget.checked)}
          />
          {copy.select}
        </label>
        <span role="status">
          {copy.summary(visible.length, selected.size, selected.size - checked)}
        </span>
      </div>
      {visible.length ? (
        <MediaFiles files={visible} view={view} copy={copy} selected={selected} toggle={toggle} />
      ) : (
        <div className="s2g-media-empty">{items.length ? copy.noMatches : copy.empty}</div>
      )}
    </div>
  );
});
