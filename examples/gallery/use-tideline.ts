import { useEffect, useRef, useState } from 'react';
import {
  deviceScene,
  neutralEdit,
  sampleEdits,
  sampleMarks,
  sampleSeries,
  unmarked,
  type Edit,
  type Mark,
  type Photo,
} from './tideline-photos';
import { decodePhoto, forgetSources, keepSource } from './tideline-render';

type Step = { id: string; label: string; edit: Edit; key?: string };
export type PhotoHistory = { steps: Step[]; index: number };
type Series = { marks: Record<string, Mark>; histories: Record<string, PhotoHistory> };
type Snapshot = { series: Series; label: string; current: string; key?: string };
type State = { series: Series; past: Snapshot[]; future: Snapshot[] };

export type View = 'grid' | 'single' | 'compare' | 'develop';
export type Filter = { show: 'all' | 'unrated' | 'pick' | 'reject'; stars: number };
export const allPhotos: Filter = { show: 'all', stars: 0 };

const opened: PhotoHistory = {
  steps: [{ id: '0', label: 'Original', edit: neutralEdit }],
  index: 0,
};
const undoLimit = 200;

function initialState(): State {
  const histories = Object.fromEntries(
    Object.entries(sampleEdits).map(([id, edit]) => [
      id,
      { steps: [...opened.steps, { id: '1', label: 'Warm dawn', edit }], index: 1 },
    ]),
  );
  return { series: { marks: sampleMarks, histories }, past: [], future: [] };
}

export function matches({ show, stars }: Filter, mark: Mark) {
  if (mark.stars < stars) return false;
  if (show === 'unrated') return !mark.flag && !mark.stars;
  return show === 'all' || mark.flag === show;
}

function useSeries() {
  const [state, setState] = useState(initialState);

  /** Changes that share a key continue the same undo step, such as one slider drag. */
  function commit(
    label: string,
    current: string,
    change: (series: Series) => Series,
    key?: string,
  ) {
    setState(({ series, past, future }) => {
      const next = change(series);
      if (next === series) return { series, past, future };
      const last = past.at(-1);
      if (key && last?.key === key) {
        return { series: next, past: [...past.slice(0, -1), { ...last, label }], future: [] };
      }
      const entry = { series, label, current, key };
      return { series: next, past: [...past, entry].slice(-undoLimit), future: [] };
    });
  }

  function travel(back: boolean) {
    const entry = (back ? state.past : state.future).at(-1);
    if (!entry) return;
    const mirror = { ...entry, series: state.series, key: undefined };
    setState({
      series: entry.series,
      past: back ? state.past.slice(0, -1) : [...state.past, mirror],
      future: back ? [...state.future, mirror] : state.future.slice(0, -1),
    });
    return entry;
  }

  return {
    series: state.series,
    undoLabel: state.past.at(-1)?.label,
    redoLabel: state.future.at(-1)?.label,
    commit,
    travel,
  };
}

function append(history: PhotoHistory, label: string, edit: Edit, key?: string): PhotoHistory {
  const tip = history.steps[history.index];
  const merge = key !== undefined && tip.key === key;
  const kept = history.steps.slice(0, history.index + (merge ? 0 : 1));
  const id = merge ? tip.id : String(Number(tip.id) + 1);
  return { steps: [...kept, { id, label, edit, key }], index: kept.length };
}

function useDeviceFiles(add: (photos: Photo[]) => void) {
  const [reading, setReading] = useState(false);
  const [unreadable, setUnreadable] = useState<string[]>([]);
  const files = useRef(new Map<string, string>());

  useEffect(() => {
    const urls = files.current;
    return () => {
      forgetSources([...urls.values()]);
      for (const url of urls.values()) URL.revokeObjectURL(url);
      urls.clear();
    };
  }, []);

  async function open(list: File[]) {
    if (!list.length || reading) return;
    setReading(true);
    setUnreadable([]);
    const photos: Photo[] = [];
    const failed: string[] = [];
    for (const file of list) {
      const key = [file.name, file.size, file.lastModified].join('/');
      if (files.current.has(key)) continue;
      const src = URL.createObjectURL(file);
      try {
        const image = await decodePhoto(src);
        keepSource(src, image);
        files.current.set(key, src);
        photos.push({
          id: src,
          scene: deviceScene,
          name: file.name,
          src,
          alt: file.name,
          width: image.naturalWidth,
          height: image.naturalHeight,
          time: '',
          details: `${image.naturalWidth} × ${image.naturalHeight} px`,
        });
      } catch {
        URL.revokeObjectURL(src);
        failed.push(file.name);
      }
    }
    setUnreadable(failed);
    setReading(false);
    if (photos.length) add(photos);
  }

  return { open, reading, unreadable, dismiss: () => setUnreadable([]) };
}

export function useTideline() {
  const { series, commit, travel, undoLabel, redoLabel } = useSeries();
  const [photos, setPhotos] = useState(sampleSeries);
  const [filter, setFilter] = useState(allPhotos);
  const [currentId, setCurrentId] = useState('dawn-1');
  const [selectedIds, setSelectedIds] = useState(['dawn-1']);
  const [advance, setAdvance] = useState(true);
  const [message, setMessage] = useState('');
  const files = useDeviceFiles((added) => {
    setPhotos((all) => [...all, ...added]);
    setFilter(allPhotos);
    focusOn(added[0].id);
    setMessage(added.length === 1 ? `Opened ${added[0].name}` : `Opened ${added.length} photos`);
  });

  const markOf = (id: string) => series.marks[id] ?? unmarked;
  const historyOf = (id: string) => series.histories[id] ?? opened;
  const editOf = (id: string) => {
    const { steps, index } = historyOf(id);
    return steps[index].edit;
  };
  const visible = photos.filter((photo) => matches(filter, markOf(photo.id)));
  const current = photos.find((photo) => photo.id === currentId)!;
  const selected = photos.filter((photo) => selectedIds.includes(photo.id));
  const count = (show: Filter['show']) =>
    photos.filter((photo) => matches({ show, stars: filter.stars }, markOf(photo.id))).length;

  function focusOn(id: string) {
    setCurrentId(id);
    setSelectedIds([id]);
  }

  /** Move without dropping a selection of several photos. */
  function visit(id: string) {
    setCurrentId(id);
    if (selected.length < 2) setSelectedIds([id]);
  }

  function step(delta: number) {
    const index = visible.findIndex((photo) => photo.id === currentId);
    const next = visible[index + delta];
    if (next) visit(next.id);
  }

  function changeFilter(next: Filter) {
    setFilter(next);
    const shown = photos.filter((photo) => matches(next, markOf(photo.id)));
    if (shown.length && !shown.some((photo) => photo.id === currentId)) visit(shown[0].id);
  }

  function mark(ids: string[], change: Partial<Mark>, moveOn: boolean) {
    if (!ids.length) return;
    const names =
      ids.length === 1 ? photos.find(({ id }) => id === ids[0])!.name : `${ids.length} photos`;
    const label =
      change.stars !== undefined
        ? `${change.stars ? '★'.repeat(change.stars) : 'No stars'} for ${names}`
        : `${change.flag === 'pick' ? 'Picked' : change.flag ? 'Rejected' : 'Unflagged'} ${names}`;
    const marks = { ...series.marks };
    for (const id of ids) marks[id] = { ...markOf(id), ...change };
    commit(label, currentId, (all) => ({ ...all, marks }));
    setMessage(label);

    // Find the next photo in the old order, skipping any that just left the filter.
    const index = visible.findIndex((photo) => photo.id === currentId);
    const stays = (photo: Photo) => matches(filter, marks[photo.id] ?? unmarked);
    const later = visible.slice(index + 1).find(stays);
    if ((moveOn && ids.length === 1) || !stays(current)) {
      const next =
        later ?? (stays(current) ? current : visible.slice(0, index).filter(stays).at(-1));
      if (next) visit(next.id);
    }
  }

  function edit(id: string, label: string, next: Edit, key?: string) {
    commit(
      `${label} on ${current.name}`,
      id,
      (all) => ({
        ...all,
        histories: {
          ...all.histories,
          [id]: append(all.histories[id] ?? opened, label, next, key),
        },
      }),
      key && id + key,
    );
  }

  function restore(id: string, stepId: string) {
    const history = historyOf(id);
    const index = history.steps.findIndex((item) => item.id === stepId);
    commit(`History step on ${current.name}`, id, (all) => ({
      ...all,
      histories: { ...all.histories, [id]: { ...history, index } },
    }));
  }

  function apply(from: Photo, targets: string[], merge: (edit: Edit) => Edit) {
    const label = `Settings from ${from.name}`;
    commit(
      `${label} on ${targets.length === 1 ? '1 photo' : targets.length + ' photos'}`,
      currentId,
      (all) => {
        const histories = { ...all.histories };
        for (const id of targets) histories[id] = append(historyOf(id), label, merge(editOf(id)));
        return { ...all, histories };
      },
    );
    setMessage(`Applied to ${targets.length === 1 ? '1 photo' : targets.length + ' photos'}`);
  }

  function undo(back: boolean) {
    const entry = travel(back);
    if (!entry) return;
    setMessage(`${back ? 'Undid' : 'Redid'}: ${entry.label}`);
    if (entry.current !== currentId) visit(entry.current);
  }

  return {
    photos,
    visible,
    current,
    currentId,
    selected,
    selectedIds,
    filter,
    advance,
    message,
    files,
    markOf,
    editOf,
    historyOf,
    count,
    select(ids: string[], id: string) {
      setSelectedIds(ids);
      setCurrentId(id);
    },
    setAdvance,
    setMessage,
    visit,
    step,
    changeFilter,
    mark,
    edit,
    restore,
    apply,
    undo,
    undoLabel,
    redoLabel,
  };
}

export type Tideline = ReturnType<typeof useTideline>;
