import { useLayoutEffect, useRef, useState } from 'react';
import { nameOrder, pathTo, sorted, type ArchiveSort, type Entry } from './coast-atlas';
import { useArchiveSelection } from './archive-selection';

type Location = {
  folder: string;
  search: string;
  inTrash: boolean;
  trashSearch: string;
  sort: ArchiveSort;
};
type Visit = Location & { ids: string[]; anchor: string; top: number };
type History = { back: Visit[]; forward: Visit[] };

function available(entries: Entry[], folder: string) {
  return pathTo(entries, folder)[0]?.id === 'atlas';
}

function results(entries: Entry[], view: Location) {
  const query = (view.inTrash ? view.trashSearch : view.search).trim();
  const rows = entries.filter((item) => {
    if (view.inTrash ? !item.original : !available(entries, item.id)) return false;
    return query
      ? item.parent && item.name.toLowerCase().includes(query.toLowerCase())
      : view.inTrash || item.parent === view.folder;
  });
  return { query, rows: sorted(rows, view.sort, entries) };
}

export function useArchiveHistory(entries: Entry[], onChange: () => void) {
  const [location, setLocation] = useState<Location>({
    folder: 'proofs',
    search: '',
    inTrash: false,
    trashSearch: '',
    sort: nameOrder,
  });
  const [history, setHistory] = useState<History>({ back: [], forward: [] });
  const [expanded, setExpanded] = useState(new Set(['atlas', 'proofs', 'field']));
  const list = useRef<HTMLDivElement>(null);
  const typing = useRef(false);
  const top = useRef(0);
  const { query, rows } = results(entries, location);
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
    if (!next.inTrash && !next.search.trim()) {
      const path = pathTo(data, next.folder).map((item) => item.id);
      setExpanded((old) => new Set([...old, ...path]));
    }
  }

  function remember() {
    setHistory({ back: [snapshot(), ...history.back], forward: [] });
  }

  function visit(next: Location, ids: string[] = [], data = entries) {
    if (
      next.inTrash !== location.inTrash ||
      next.folder !== location.folder ||
      next.search !== location.search
    ) {
      remember();
    }
    show(next, data);
    selection.select(ids);
  }

  function changeSearch(value: string) {
    const next = location.inTrash
      ? { ...location, trashSearch: value }
      : { ...location, search: value };
    if (!typing.current) remember();
    show(next);
    typing.current = true;
    selection.select([]);
  }

  function step(direction: keyof History) {
    const stack = history[direction];
    const index = stack.findIndex(
      (view) => view.inTrash || view.search.trim() || available(entries, view.folder),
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
      const visible = results(entries, next).rows.filter((item) => ids.includes(item.id));
      const remaining = visible.map((item) => item.id);
      selection.select(remaining, remaining.includes(anchor) ? anchor : remaining[0]);
    };
  }

  return {
    location,
    list,
    expanded,
    setExpanded,
    query,
    rows,
    selection,
    visit,
    changeSort: (sort: ArchiveSort) => {
      top.current = 0;
      setLocation({ ...location, sort });
    },
    changeSearch,
    finishSearch: () => {
      typing.current = false;
    },
    back: step('back'),
    forward: step('forward'),
    resetFolder: () => setLocation({ ...location, folder: 'atlas' }),
  };
}
