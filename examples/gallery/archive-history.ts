import { useLayoutEffect, useRef, useState } from 'react';
import {
  nameOrder,
  pathTo,
  sorted,
  typeOf,
  type ArchiveFilter,
  type ArchiveSort,
  type ArchiveType,
  type Entry,
} from './coast-atlas';
import { useArchiveSelection } from './archive-selection';

type Location = {
  folder: string;
  inTrash: boolean;
  files: ArchiveFilter;
  trash: ArchiveFilter;
  sort: ArchiveSort;
};
type Visit = Location & { ids: string[]; anchor: string; top: number };
type History = { back: Visit[]; forward: Visit[] };

function available(entries: Entry[], folder: string) {
  return pathTo(entries, folder)[0]?.id === 'atlas';
}

function activeFilter(view: Location) {
  const { search, type } = view.inTrash ? view.trash : view.files;
  const query = search.trim();
  return { search, query, type, filtered: !!query || type !== 'all' };
}

function results(entries: Entry[], view: Location) {
  const { query, type, filtered } = activeFilter(view);
  const rows = entries.filter((item) => {
    if (view.inTrash ? !item.original : !available(entries, item.id)) return false;
    if (!filtered) return view.inTrash || item.parent === view.folder;
    return (
      item.parent &&
      (type === 'all' || typeOf(item) === type) &&
      item.name.toLowerCase().includes(query.toLowerCase())
    );
  });
  return sorted(rows, view.sort, entries);
}

const noFilter: ArchiveFilter = { search: '', type: 'all' };

export function useArchiveHistory(entries: Entry[], onChange: () => void) {
  const [location, setLocation] = useState<Location>({
    folder: 'proofs',
    inTrash: false,
    files: noFilter,
    trash: noFilter,
    sort: nameOrder,
  });
  const [history, setHistory] = useState<History>({ back: [], forward: [] });
  const [expanded, setExpanded] = useState(new Set(['atlas', 'proofs', 'field']));
  const list = useRef<HTMLDivElement>(null);
  const typing = useRef(false);
  const top = useRef(0);
  const filter = activeFilter(location);
  const rows = results(entries, location);
  const selection = useArchiveSelection(rows, onChange);

  useLayoutEffect(() => {
    if (list.current) list.current.scrollTop = top.current;
  }, [location]);

  function snapshot(): Visit {
    return {
      ...location,
      ids: selection.items.map((item) => item.id),
      anchor: selection.anchor,
      top: list.current?.scrollTop ?? 0,
    };
  }

  function show(next: Location, data = entries, scroll = 0) {
    typing.current = false;
    top.current = scroll;
    setLocation(next);
    if (!next.inTrash && !activeFilter(next).filtered) {
      const path = pathTo(data, next.folder).map((item) => item.id);
      setExpanded((old) => new Set([...old, ...path]));
    }
  }

  function remember() {
    setHistory({ back: [snapshot(), ...history.back], forward: [] });
  }

  function selectVisible(view: Location, ids: string[], anchor: string, data = entries) {
    const visible = results(data, view).filter((item) => ids.includes(item.id));
    const remaining = visible.map((item) => item.id);
    selection.select(remaining, remaining.includes(anchor) ? anchor : remaining[0]);
  }

  function visit(next: Location, ids: string[] = [], data = entries) {
    if (
      next.inTrash !== location.inTrash ||
      next.folder !== location.folder ||
      next.files.search !== location.files.search ||
      next.files.type !== location.files.type
    ) {
      remember();
    }
    show(next, data);
    selectVisible(next, ids, ids[0], data);
  }

  function changeFilter(change: Partial<ArchiveFilter>) {
    const area = location.inTrash ? 'trash' : 'files';
    show({ ...location, [area]: { ...location[area], ...change } });
    selection.select([]);
  }

  function changeSearch(search: string) {
    if (!typing.current) remember();
    changeFilter({ search });
    typing.current = true;
  }

  function changeType(type: ArchiveType) {
    remember();
    changeFilter({ type });
  }

  function step(direction: keyof History) {
    const stack = history[direction];
    const index = stack.findIndex(
      (view) => view.inTrash || activeFilter(view).filtered || available(entries, view.folder),
    );
    if (index < 0) return;
    const other = direction === 'back' ? 'forward' : 'back';
    return () => {
      const { ids, anchor, top, ...next } = stack[index];
      if (!available(entries, next.folder)) next.folder = 'atlas';
      setHistory({
        ...history,
        [direction]: stack.slice(index + 1),
        [other]: [snapshot(), ...history[other]],
      });
      show(next, entries, top);
      selectVisible(next, ids, anchor);
    };
  }

  return {
    location,
    list,
    expanded,
    setExpanded,
    filter,
    rows,
    findRows: (data: Entry[]) => results(data, location),
    selection,
    visit,
    changeSort: (sort: ArchiveSort) => {
      top.current = 0;
      setLocation({ ...location, sort });
    },
    changeSearch,
    changeType,
    finishSearch: () => {
      typing.current = false;
    },
    back: step('back'),
    forward: step('forward'),
    resetFolder: () => setLocation({ ...location, folder: 'atlas' }),
  };
}
