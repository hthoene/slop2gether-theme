import { useLayoutEffect, useRef, useState } from 'react';
import {
  BatchRename,
  Button,
  Dialog,
  initialRenameRule,
  planBatchRename,
  type BatchRenameRule,
} from '@slop2gether/react';
import { locationOf, type Entry } from './coast-atlas';

type RenameProps = {
  entries: Entry[];
  items: Entry[];
  draft?: BatchRenameRule;
  onDismiss: (draft?: BatchRenameRule) => void;
  onSave: (updated: Entry[], count: number) => void;
};

export function ArchiveRename({ entries, items, draft, onDismiss, onSave }: RenameProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [rule, setRule] = useState(draft ?? initialRenameRule);
  const multiple = items.some((item) => item.parent !== items[0].parent);
  const plan = planBatchRename(
    items.map((item) => ({
      ...item,
      folder: item.bytes === undefined,
      location: multiple ? locationOf(entries, item.parent) : undefined,
    })),
    rule,
    entries,
  );
  const title = 'Rename ' + items.length + ' items';

  useLayoutEffect(() => {
    dialog.current?.showModal();
    input.current?.select();
  }, []);

  function save() {
    if (!plan.changes.size) return;
    const modified = new Date().toISOString();
    const parents = new Set(
      items.filter((item) => plan.changes.has(item.id)).map((item) => item.parent),
    );
    const updated = entries.map((item) => {
      const name = plan.changes.get(item.id);
      if (name) return { ...item, name, modified };
      return parents.has(item.id) ? { ...item, modified } : item;
    });
    dialog.current?.close();
    onSave(updated, plan.changes.size);
  }

  return (
    <Dialog
      ref={dialog}
      aria-label={title}
      style={{ '--s2g-dialog-width': '40rem' }}
      onClose={(event) =>
        onDismiss(event.currentTarget.returnValue === 'cancel' ? undefined : rule)
      }
      stickyActions
    >
      <form
        className="s2g-dialog-form"
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        <strong className="s2g-dialog-title">{title}</strong>
        <div className="s2g-dialog-body">
          <BatchRename plan={plan} onChange={setRule} inputRef={input} />
        </div>
        <div className="s2g-dialog-actions">
          <Button onClick={() => dialog.current?.close('cancel')}>Cancel</Button>
          <Button variant="primary" type="submit" disabled={!plan.changes.size}>
            Rename
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
