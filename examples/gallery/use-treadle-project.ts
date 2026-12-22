import { useEffect, useRef, useState } from 'react';
import { fileName, moveFile } from './treadle-check';
import { entryId, originalFiles, type ProjectFile } from './treadle-project';

export type Project = {
  files: ProjectFile[];
  tabs: string[];
  active?: string;
  wrap: boolean;
  tabSize: number;
  auto: boolean;
  sizes: { side: number; code: number; lower: number };
};
type Notice = { text: string; undo: (project: Project) => Project };

const storageKey = 'treadle-harbour-towels';

function original(): Project {
  return {
    files: originalFiles(),
    tabs: [entryId, 'drafts/goose-eye.js', 'yarns.json'],
    active: entryId,
    wrap: false,
    tabSize: 2,
    auto: true,
    sizes: { side: 17, code: 56, lower: 78 },
  };
}

function load(): Project {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey)!) as Project;
    const valid = stored.files.every((file) =>
      [file.id, file.path, file.text, file.saved].every((value) => typeof value === 'string'),
    );
    const ids = new Set(stored.files.map(({ id }) => id));
    if (!valid || typeof stored.sizes.lower !== 'number') return original();
    const tabs = stored.tabs.filter((id) => ids.has(id));
    return { ...original(), ...stored, tabs };
  } catch {
    // Nothing stored yet, or storage is damaged or blocked.
    return original();
  }
}

export function clearTreadle() {
  try {
    localStorage.removeItem(storageKey);
  } catch {
    // Without storage there is nothing to clear.
  }
}

/** Write after a short pause and when the page closes. */
function useStored(project: Project) {
  const [stored, setStored] = useState(true);
  const latest = useRef(project);
  const written = useRef(project);
  latest.current = project;
  const write = useRef(() => {
    if (written.current === latest.current) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(latest.current));
      written.current = latest.current;
      setStored(true);
    } catch {
      setStored(false);
    }
  });
  useEffect(() => {
    const timer = setTimeout(() => write.current(), 300);
    return () => clearTimeout(timer);
  }, [project]);
  useEffect(() => {
    const now = write.current;
    window.addEventListener('pagehide', now);
    return () => window.removeEventListener('pagehide', now);
  }, []);
  return stored;
}

function without(project: Project, ids: readonly string[]) {
  const tabs = project.tabs.filter((id) => !ids.includes(id));
  const index = project.tabs.indexOf(project.active ?? '');
  const active = ids.includes(project.active ?? '')
    ? tabs[Math.min(index, tabs.length - 1)]
    : project.active;
  return { ...project, files: project.files.filter(({ id }) => !ids.includes(id)), tabs, active };
}

export function useTreadleProject() {
  const [project, setProject] = useState(load);
  const [notice, setNotice] = useState<Notice & { id: number }>();
  const stored = useStored(project);
  const { files } = project;
  const change = (part: Partial<Project>) => setProject((now) => ({ ...now, ...part }));
  const edit = (id: string, update: (file: ProjectFile) => ProjectFile) =>
    setProject((now) => ({
      ...now,
      files: now.files.map((file) => (file.id === id ? update(file) : file)),
    }));
  const tell = (text: string, undo: Notice['undo']) =>
    setNotice((before) => ({ text, undo, id: (before?.id ?? 0) + 1 }));

  function open(id: string) {
    setProject((now) => ({
      ...now,
      active: id,
      tabs: now.tabs.includes(id) ? now.tabs : [...now.tabs, id],
    }));
  }

  return {
    ...project,
    stored,
    notice,
    change,
    open,
    dismiss: () => setNotice(undefined),
    undo() {
      if (notice) setProject(notice.undo);
      setNotice(undefined);
    },
    write: (id: string, text: string) => edit(id, (file) => ({ ...file, text })),
    save(ids: readonly string[]) {
      setProject((now) => ({
        ...now,
        files: now.files.map((file) =>
          ids.includes(file.id) && file.saved !== file.text ? { ...file, saved: file.text } : file,
        ),
      }));
    },
    revert(id: string) {
      const { text, path } = files.find((file) => file.id === id)!;
      edit(id, (file) => ({ ...file, text: file.saved }));
      tell(`${fileName(path)} is back at the saved version.`, (now) => ({
        ...now,
        files: now.files.map((file) => (file.id === id ? { ...file, text } : file)),
      }));
    },
    close(id: string, next?: string) {
      setProject((now) => ({
        ...now,
        tabs: now.tabs.filter((item) => item !== id),
        active: next,
        files: now.files.map((file) => (file.id === id ? { ...file, text: file.saved } : file)),
      }));
    },
    create(path: string) {
      const id = crypto.randomUUID();
      setProject((now) => ({ ...now, files: [...now.files, { id, path, text: '', saved: '' }] }));
      open(id);
      tell(`${path} was created.`, (now) => without(now, [id]));
    },
    /** Moves one file, or everything in a folder. Imports follow. */
    rename(from: string, to: string, folder: boolean) {
      const moved = (item: string) =>
        folder && item.startsWith(from + '/') ? to + item.slice(from.length) : item;
      const ids = files.filter(({ path }) => (folder ? moved(path) !== path : path === from));
      const move = (list: ProjectFile[], back: boolean) =>
        ids.reduce(
          (all, { id, path }) =>
            all.some((file) => file.id === id)
              ? moveFile(all, id, back ? path : folder ? moved(path) : to)
              : all,
          list,
        );
      setProject((now) => ({ ...now, files: move(now.files, false) }));
      tell(`${from} is now ${to}. Imports were updated.`, (now) => ({
        ...now,
        files: move(now.files, true),
      }));
    },
    remove(ids: readonly string[], name: string) {
      const before = project;
      const removed = files.filter(({ id }) => ids.includes(id));
      setProject((now) => without(now, ids));
      tell(`${name} was deleted.`, (now) => ({
        ...now,
        files: [...now.files, ...removed],
        tabs: [...new Set([...before.tabs, ...now.tabs])],
        active: before.active ?? now.active,
      }));
    },
    restore() {
      const before = project;
      const { files: first, tabs, active } = original();
      setProject((now) => ({ ...now, files: first, tabs, active }));
      tell('The original project is back.', (now) => ({
        ...now,
        ...{ files: before.files, tabs: before.tabs, active: before.active },
      }));
    },
  };
}

export type TreadleProject = ReturnType<typeof useTreadleProject>;
