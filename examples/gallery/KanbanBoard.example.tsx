import { useLayoutEffect, useRef, useState } from 'react';
import {
  Button,
  Dialog,
  FormField,
  KanbanBoard,
  Stack,
  TextField,
  type KanbanColumn,
} from '@slop2gether/react';
import type { Example } from './gallery';

type Task = { title: string; pages: string; assignee: string };
type Target = { column: KanbanColumn; card?: string };

const tasks: Record<string, Task> = {
  tides: { title: 'Check the spring tide tables', pages: 'pp. 6–7', assignee: 'Rosa' },
  interview: { title: 'Trim the ferry pilot interview', pages: 'pp. 18–23', assignee: 'Kit' },
  names: { title: 'Confirm boat names in captions', pages: 'pp. 10–15', assignee: 'Rosa' },
  map: { title: 'Check the fold on the estuary map', pages: 'pp. 16–17', assignee: 'Jules' },
  cover: { title: 'Approve the lighthouse crop', pages: 'Front cover', assignee: 'Elin' },
};

const issue = [
  { id: 'copy', title: 'Copy editing', cards: ['tides', 'interview', 'names'] },
  { id: 'proof', title: 'Page proofs', cards: ['map', 'cover'] },
  { id: 'press', title: 'Ready for press', cards: [] },
];

type EditorProps = {
  heading: string;
  initial: Task;
  action: string;
  onClose: (draft: Task, save: boolean) => void;
};

function CardEditor({ heading, initial, action, onClose }: EditorProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState(initial);
  useLayoutEffect(() => {
    dialog.current?.showModal();
  }, []);

  function field(key: keyof Task, label: string) {
    return (
      <FormField label={label}>
        <TextField
          required={key === 'title'}
          value={draft[key]}
          onChange={(event) => setDraft({ ...draft, [key]: event.currentTarget.value })}
        />
      </FormField>
    );
  }

  return (
    <Dialog
      ref={dialog}
      aria-label={heading}
      onClose={(event) => onClose(draft, event.currentTarget.returnValue === 'save')}
      stickyActions
    >
      <form className="s2g-dialog-form" method="dialog">
        <h2 className="s2g-dialog-title">{heading}</h2>
        <div className="s2g-dialog-body">
          {field('title', 'Title')}
          {field('pages', 'Page reference (optional)')}
          {field('assignee', 'Assignee (optional)')}
          <p className="s2g-dialog-description">Close and reopen to continue this draft.</p>
        </div>
        <div className="s2g-dialog-actions">
          <Button onClick={() => dialog.current?.close()}>Close</Button>
          <Button type="submit" value="save" variant="primary" disabled={!draft.title.trim()}>
            {action}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

function useIssue() {
  const [records, setRecords] = useState(tasks);
  const [order, setOrder] = useState(issue);
  const [previous, setPrevious] = useState<typeof issue>();
  const columns = order.map((column) => ({
    ...column,
    cards: column.cards.map((id) => {
      const { title, pages, assignee } = records[id];
      return { id, title, detail: [pages, assignee].filter(Boolean).join(' · ') || undefined };
    }),
  }));

  function saveTask(target: Target, draft: Task) {
    const id = target.card ?? `task-${Object.keys(records).length}`;
    const { title, pages, assignee } = draft;
    setRecords({
      ...records,
      [id]: { title: title.trim(), pages: pages.trim(), assignee: assignee.trim() },
    });
    if (target.card) return;
    const append = (lanes: typeof issue) =>
      lanes.map((lane) =>
        lane.id === target.column.id ? { ...lane, cards: [...lane.cards, id] } : lane,
      );
    setOrder(append(order));
    if (previous) setPrevious(append(previous));
  }

  function move(next: KanbanColumn[]) {
    setPrevious(order);
    setOrder(next.map((lane) => ({ ...lane, cards: lane.cards.map((card) => card.id) })));
  }

  function undo() {
    if (previous) setOrder(previous);
    setPrevious(undefined);
  }

  return { columns, records, saveTask, move, undo, canUndo: !!previous };
}

function PressDesk() {
  const { columns, records, saveTask, move, undo, canUndo } = useIssue();
  const [target, setTarget] = useState<Target>();
  const [drafts, setDrafts] = useState<Record<string, Task | undefined>>({});
  const draftKey = target?.card ?? `new-${target?.column.id}`;

  function closeEditor(draft: Task, save: boolean) {
    setTarget(undefined);
    setDrafts({ ...drafts, [draftKey]: save ? undefined : draft });
    if (save && target) saveTask(target, draft);
  }

  return (
    <>
      <Stack>
        <Stack direction="row" justify="space-between">
          <strong>Salt Line · Issue 12</strong>
          <Button aria-disabled={!canUndo} onClick={undo}>
            Undo move
          </Button>
        </Stack>
        <KanbanBoard
          aria-label="Salt Line print production"
          columns={columns}
          onAddCard={(column) => setTarget({ column })}
          onEditCard={(card, column) => setTarget({ column, card: card.id })}
          onMove={move}
        />
        <span>
          Choose a title to edit. Drag the dotted handle or use the arrow menu to move a card.
        </span>
      </Stack>
      {target && (
        <CardEditor
          heading={`${target.card ? 'Edit' : 'Add'} card · ${target.column.title}`}
          initial={
            drafts[draftKey] ??
            (target.card ? records[target.card] : { title: '', pages: '', assignee: '' })
          }
          action={target.card ? 'Save changes' : 'Add card'}
          onClose={closeEditor}
        />
      )}
    </>
  );
}

export default {
  group: 'Data',
  render: PressDesk,
  fullWidth: true,
  icon: 'M3 4h18v16H3zM9 4v16M15 4v16M5 8h2m-2 4h2m4-4h2m4 0h2',
} satisfies Example;
