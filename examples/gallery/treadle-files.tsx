import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import {
  ContextMenu,
  IconButton,
  SearchField,
  TreeView,
  type ActionMenuItem,
  type TreeViewItem,
} from '@slop2gether/react';
import { fileName } from './treadle-check';
import { Icon, iconFor, paths } from './treadle-icons';
import type { ProjectFile } from './treadle-project';
import type { Workspace } from './use-treadle';

type Hit = { file: ProjectFile; line: number; column: number; text: string; length: number };
const maxHits = 300;

function findInProject(files: readonly ProjectFile[], query: string) {
  const hits: Hit[] = [];
  const term = query.toLowerCase();
  for (const file of [...files].sort((a, b) => a.path.localeCompare(b.path))) {
    for (const [index, text] of file.text.split('\n').entries()) {
      const line = text.toLowerCase();
      for (let at = line.indexOf(term); at >= 0; at = line.indexOf(term, at + term.length)) {
        hits.push({ file, line: index + 1, column: at + 1, text, length: term.length });
        if (hits.length === maxHits) return hits;
      }
    }
  }
  return hits;
}

/** Up and Down walk through the hits. Up on the first one returns to the search. */
function walkHits(event: KeyboardEvent<HTMLElement>) {
  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
  if (!step) return;
  const pane = event.currentTarget.closest('.treadle-files')!;
  const stops = [...pane.querySelectorAll<HTMLElement>('input, .treadle-hits button')];
  const next = stops[stops.indexOf(document.activeElement as HTMLElement) + step];
  if (!next) return;
  event.preventDefault();
  next.focus();
}

function Hits({ app, hits }: { app: Workspace; hits: Hit[] }) {
  const groups = new Map<ProjectFile, Hit[]>();
  for (const hit of hits) groups.set(hit.file, [...(groups.get(hit.file) ?? []), hit]);
  return (
    <div className="treadle-hits" onKeyDown={walkHits}>
      {[...groups].map(([file, found]) => (
        <section key={file.id} aria-label={file.path}>
          <h4>
            {file.path} <span>{found.length}</span>
          </h4>
          {found.map(({ line, column, text, length }) => {
            const start = Math.max(0, column - 1 - 8);
            const range = { line, column, endColumn: column + length };
            return (
              <button
                key={`${line}:${column}`}
                type="button"
                onClick={() => app.reveal(file.id, range)}
              >
                <span className="treadle-line">
                  <span className="treadle-hidden">Line </span>
                  {line}
                </span>
                <span>
                  {start > 0 && '…'}
                  {text.slice(start, column - 1).trimStart()}
                  <mark>{text.slice(column - 1, column - 1 + length)}</mark>
                  {text.slice(column - 1 + length, column + 60)}
                </span>
              </button>
            );
          })}
        </section>
      ))}
    </div>
  );
}

function treeItems(app: Workspace) {
  const folders = new Map<string, TreeViewItem[]>();
  const leaf = ({ id, path, text, saved }: ProjectFile): TreeViewItem => {
    const count = app.problems.filter(({ file }) => file === id).length;
    return {
      id,
      label: fileName(path),
      icon: <Icon path={iconFor(path)} />,
      count: count || (text !== saved ? '•' : undefined),
      countLabel: count ? `${count} ${count === 1 ? 'problem' : 'problems'}` : 'Unsaved changes',
    };
  };
  const sorted = [...app.files].sort((a, b) => a.path.localeCompare(b.path, 'en'));
  const top: TreeViewItem[] = [];
  for (const file of sorted) {
    const end = file.path.lastIndexOf('/');
    if (end < 0) top.push(leaf(file));
    else {
      const folder = file.path.slice(0, end);
      folders.set(folder, [...(folders.get(folder) ?? []), leaf(file)]);
    }
  }
  const branches = [...folders].map(([folder, children]) => ({
    ...{ id: folder + '/', label: folder, selectable: false, children },
    icon: <Icon path={paths.folder} />,
  }));
  return [...branches, ...top];
}

function Tree({ app }: { app: Workspace }) {
  const [target, setTarget] = useState<string>();
  const [closed, setClosed] = useState<string[]>([]);
  const items = treeItems(app);
  const folders = items.filter(({ children }) => children).map(({ id }) => id);
  const item = target && (folders.includes(target) || app.find(target)) ? target : app.active;
  const folder = item?.endsWith('/') ? item : undefined;
  const actions: ActionMenuItem[] = [
    { value: 'new', label: folder ? `New file in ${folder.slice(0, -1)}…` : 'New file…' },
  ];
  if (item)
    actions.push(
      { value: 'rename', label: 'Rename or move…', shortcut: ['F2'] },
      { value: 'delete', label: 'Delete', shortcut: ['Delete'], variant: 'destructive' },
    );
  const name = folder?.slice(0, -1) ?? (item && app.find(item)?.path);

  function act(action: string) {
    if (action === 'new') app.ask({ kind: 'new', folder: folder ?? '' });
    if (!item) return;
    if (action === 'rename') app.ask({ kind: 'rename', path: name!, folder: Boolean(folder) });
    if (action === 'delete') app.removeItem(item);
  }

  return (
    <ContextMenu
      className="treadle-tree"
      label={name ? `Options for ${name}` : 'File options'}
      items={actions}
      onAction={act}
      onContextMenu={(event) => {
        const row = (event.target as Element).closest<HTMLElement>('[data-id]');
        if (row) setTarget(row.dataset.id);
      }}
    >
      <TreeView
        aria-label="Files"
        items={items}
        expandedIds={new Set(folders.filter((id) => !closed.includes(id)))}
        onExpansionChange={(open) => setClosed(folders.filter((id) => !open.has(id)))}
        selectedId={app.active ?? null}
        onSelectionChange={({ id }) => app.show(id)}
        onFocus={(event) => setTarget((event.target as HTMLElement).dataset.id)}
        onKeyDown={(event) => {
          const action = { F2: 'rename', Delete: 'delete' }[event.key];
          if (!action || event.repeat) return;
          event.preventDefault();
          act(action);
        }}
      />
    </ContextMenu>
  );
}

export function FilesPane({ app }: { app: Workspace }) {
  const { query, setQuery, files } = app;
  const term = query.trim();
  const hits = useMemo(() => (term ? findInProject(files, term) : []), [files, term]);
  const input = useRef<HTMLInputElement>(null);
  const count = hits.length === maxHits ? `More than ${maxHits}` : String(hits.length);

  return (
    <div className="treadle-files">
      <div className="treadle-find" role="search">
        <SearchField
          ref={input}
          aria-label="Search in all files"
          placeholder="Search"
          value={query}
          onChange={({ currentTarget }) => setQuery(currentTarget.value)}
          onKeyDown={walkHits}
        />
        <IconButton
          label="New file"
          title="New file"
          onClick={() => app.ask({ kind: 'new', folder: '' })}
        >
          <Icon path={paths.add} />
        </IconButton>
      </div>
      <p role="status" className="treadle-count">
        {term &&
          (hits.length
            ? `${count} ${hits.length === 1 ? 'match' : 'matches'}`
            : `Nothing in the project contains “${term}”.`)}
      </p>
      {term ? <Hits app={app} hits={hits} /> : <Tree app={app} />}
    </div>
  );
}
