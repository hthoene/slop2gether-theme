import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { Button, Dialog, SegmentedControl } from '@slop2gether/react';
import { pathTo, type Entry } from './coast-atlas';
import { FieldNotes, pairName, useFieldNotes } from './field-notes';
import type { Discussion } from './local-discussion';
import { ProofEditor, useProof, type Proof } from './proof-comments';

type Source = 'survey' | Proof;
export type ReviewDialogs = Partial<Record<Source | 'list', HTMLDialogElement | null>>;
type Thread =
  | ReturnType<typeof useFieldNotes>['threads'][number]
  | { file: Proof; id: string; number: number; discussion: Discussion };
type Place = { key: string; index: number; offset: number };

function proofThreads({ proof, spots }: ReturnType<typeof useProof>): Thread[] {
  return spots.map(({ id, discussion }, index) => ({
    file: proof,
    id,
    number: index + 1,
    discussion,
  }));
}

function DiscussionList({
  dialogs,
  entries,
  threads,
  reviewing,
  open,
}: {
  dialogs: RefObject<ReviewDialogs>;
  entries: Entry[];
  threads: Thread[];
  reviewing: boolean;
  open: (thread: Thread) => void;
}) {
  const [filter, setFilter] = useState('All');
  const list = useRef<HTMLUListElement>(null);
  const filters = useRef<HTMLDivElement>(null);
  const place = useRef<Place | null>(null);
  const visible = threads.filter(
    ({ file, discussion }) =>
      discussion.comments.length &&
      pathTo(entries, file)[0].id === 'atlas' &&
      (filter === 'All' || discussion.resolved === (filter === 'Resolved')),
  );

  function visit(thread: Thread, index: number, button: HTMLButtonElement) {
    const offset = button.getBoundingClientRect().top - list.current!.getBoundingClientRect().top;
    place.current = { key: button.value, index, offset };
    open(thread);
  }

  useLayoutEffect(() => {
    if (reviewing || !place.current || !list.current) return;
    const { key, index, offset } = place.current;
    place.current = null;
    const buttons = Array.from(list.current.querySelectorAll('button'));
    const target =
      buttons.find((button) => button.value === key) ??
      buttons[Math.min(index, buttons.length - 1)];
    if (!target) {
      filters.current?.querySelector<HTMLInputElement>('input:checked')?.focus();
      return;
    }
    target.focus({ preventScroll: true });
    const top = target.getBoundingClientRect().top - list.current.getBoundingClientRect().top;
    list.current.scrollTop += top - offset;
    if (offset >= list.current.clientHeight || offset + target.offsetHeight <= 0) {
      target.scrollIntoView({ block: 'nearest' });
    }
  }, [reviewing]);

  return (
    <Dialog
      ref={(node) => {
        dialogs.current.list = node;
      }}
      aria-label="Discussions"
      style={{ '--s2g-dialog-width': '38rem' }}
      stickyHeader
    >
      <div className="s2g-dialog-header">
        <strong className="s2g-dialog-title">Discussions</strong>
        <Button onClick={() => dialogs.current.list?.close()}>Close</Button>
      </div>
      <SegmentedControl
        ref={filters}
        label="Discussion status"
        items={['All', 'Open', 'Resolved'].map((value) => ({ value, label: value }))}
        value={filter}
        onValueChange={(value) => {
          setFilter(value);
          list.current!.scrollTop = 0;
        }}
      />
      <ul className="s2g-dialog-body atlas-threads" role="list" ref={list}>
        {visible.map((thread, index) => {
          const { file, id, number, discussion } = thread;
          const key = file + ':' + id;
          const latest = discussion.comments.at(-1)!;
          return (
            <li key={key}>
              <button
                type="button"
                value={key}
                aria-haspopup="dialog"
                onClick={(event) => visit(thread, index, event.currentTarget)}
              >
                <strong>
                  <bdi>{entries.find((item) => item.id === file)?.name}</bdi> ·{' '}
                  {thread.file === 'survey' ? pairName(thread.pair) + ' · Change' : 'Pin'} {number}
                </strong>
                <span>{discussion.resolved ? 'Resolved' : 'Open'}</span>
                <span>
                  <bdi>{latest.author}</bdi> · <bdi>{latest.text}</bdi>
                </span>
              </button>
            </li>
          );
        })}
        {!visible.length && (
          <li role="status">No {filter === 'All' ? '' : filter.toLowerCase() + ' '}discussions.</li>
        )}
      </ul>
    </Dialog>
  );
}

export function ArchiveDiscussions({
  entries,
  onRestore,
  dialogs,
}: {
  entries: Entry[];
  onRestore: (modified: string, bytes: number) => void;
  dialogs: RefObject<ReviewDialogs>;
}) {
  const notes = useFieldNotes();
  const proofs = { bird: useProof('bird'), light: useProof('light') };
  const [jump, setJump] = useState<Thread>();
  const [revision, setRevision] = useState(0);
  const threads: Thread[] = [
    ...notes.threads,
    ...proofThreads(proofs.bird),
    ...proofThreads(proofs.light),
  ];

  function open(thread: Thread) {
    setJump(thread);
    // Start in Changes even when the previous visit ended in Preview.
    if (thread.file === 'survey') {
      notes.select(thread.pair);
      setRevision((value) => value + 1);
    } else proofs[thread.file].select(thread.id);
    dialogs.current[thread.file]?.showModal();
  }

  useEffect(() => {
    if (!jump) return;
    const { file, number } = jump;
    const dialog = dialogs.current[file];
    if (file === 'survey') {
      const thread = dialog?.querySelectorAll<HTMLElement>('.s2g-comment-thread')[number - 1];
      thread?.focus({ preventScroll: true });
      thread?.closest('.s2g-text-diff-row')?.scrollIntoView({ block: 'center' });
    } else {
      dialog?.querySelector('[data-panel] [aria-current]')?.scrollIntoView({ block: 'nearest' });
      dialog?.querySelector<HTMLButtonElement>('[data-pin][aria-current]')?.focus();
    }
  }, [dialogs, jump]);

  return (
    <>
      <DiscussionList
        dialogs={dialogs}
        entries={entries}
        threads={threads}
        reviewing={!!jump}
        open={open}
      />
      {(['survey', 'bird', 'light'] as const).map((file) => (
        <Dialog
          key={file}
          ref={(node) => {
            dialogs.current[file] = node;
          }}
          aria-label={file === 'survey' ? 'Compare field notes' : 'Review print'}
          style={{ '--s2g-dialog-width': file === 'survey' ? '70rem' : '64rem' }}
          onClose={() => {
            if (file === 'survey') notes.returnToCurrent();
            setJump(undefined);
          }}
        >
          <div className="s2g-dialog-header">
            <strong className="s2g-dialog-title">
              <bdi>{entries.find((item) => item.id === file)?.name}</bdi>
            </strong>
            <Button onClick={() => dialogs.current[file]?.close()}>
              {jump ? 'Back to discussions' : 'Close'}
            </Button>
          </div>
          {file === 'survey' ? (
            <FieldNotes notes={notes} revision={revision} onRestore={onRestore} />
          ) : (
            <ProofEditor {...proofs[file]} />
          )}
        </Dialog>
      ))}
    </>
  );
}
