import { useRef, useState } from 'react';
import { Button } from '@slop2gether/react/button';
import { Dialog } from '@slop2gether/react/dialog';
import { FormField } from '@slop2gether/react/form-field';
import { SegmentedControl } from '@slop2gether/react/segmented-control';
import { Switch } from '@slop2gether/react/switch';
import { TextField } from '@slop2gether/react/text-field';

const placements = [
  { value: 'start', label: 'Start' },
  { value: 'center', label: 'Center' },
  { value: 'end', label: 'End' },
  { value: 'bottom', label: 'Bottom' },
] as const;

const newsletterFields = [
  { label: 'Title', value: 'Studio notes' },
  { label: 'Subject', value: 'Inside the print studio' },
  { label: 'Preview text', value: 'A new series of botanical prints' },
  { label: 'Sender name', value: 'North Studio' },
  { label: 'Reply address', value: 'hello@example.com' },
  { label: 'Greeting', value: 'Hello from the studio,' },
  { label: 'Headline', value: 'From sketchbook to screen print' },
  { label: 'Link text', value: 'Explore the collection' },
  { label: 'Sign-off', value: 'The studio team' },
];

function NewsletterFields({
  draft,
  setDraft,
}: {
  draft: typeof newsletterFields;
  setDraft: (fields: typeof newsletterFields) => void;
}) {
  return (
    <>
      <p className="s2g-dialog-description" id="newsletter-details">
        Close, press Escape or tap outside to keep your draft without saving.
      </p>
      {draft.map(({ label, value }, index) => (
        <FormField key={label} label={label}>
          <TextField
            value={value}
            required
            onChange={(event) => {
              const next = { label, value: event.currentTarget.value };
              setDraft(draft.map((field, i) => (i === index ? next : field)));
            }}
          />
        </FormField>
      ))}
    </>
  );
}

function NewsletterForm({
  stickyHeader,
  stickyActions,
  onClose,
  onSave,
}: {
  stickyHeader: boolean;
  stickyActions: boolean;
  onClose: () => void;
  onSave: (fields: typeof newsletterFields) => void;
}) {
  const [draft, setDraft] = useState(newsletterFields);
  const title = (
    <h2 className="s2g-dialog-title" id="edit-title">
      Newsletter details
    </h2>
  );
  const close = <Button onClick={onClose}>Close</Button>;
  const actions = (
    <div className="s2g-dialog-actions">
      {!stickyHeader && close}
      <Button type="submit" variant="primary" disabled={!draft[0].value.trim()}>
        Save changes
      </Button>
    </div>
  );
  return (
    <form className="s2g-dialog-form" method="dialog" onSubmit={() => onSave(draft)}>
      {stickyHeader && (
        <div className="s2g-dialog-header">
          {title}
          {close}
        </div>
      )}
      <div className="s2g-dialog-body">
        {!stickyHeader && title}
        <NewsletterFields draft={draft} setDraft={setDraft} />
        {!stickyActions && actions}
      </div>
      {stickyActions && actions}
    </form>
  );
}

function openEditor(dialog: HTMLDialogElement | null) {
  dialog?.showModal();
  dialog?.querySelector('input')?.focus();
}

export function DialogDemo() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [placement, setPlacement] = useState('bottom');
  const [stickyHeader, setStickyHeader] = useState(true);
  const [stickyActions, setStickyActions] = useState(true);
  const [saved, setSaved] = useState(newsletterFields);
  return (
    <>
      <div className="field-demo">
        <SegmentedControl
          label="Dialog placement"
          items={placements}
          value={placement}
          onValueChange={setPlacement}
        />
        <div className="settings">
          <label>
            Keep header visible
            <Switch checked={stickyHeader} onChange={() => setStickyHeader(!stickyHeader)} />
          </label>
          <label>
            Keep actions visible
            <Switch checked={stickyActions} onChange={() => setStickyActions(!stickyActions)} />
          </label>
        </div>
        <Button onClick={() => openEditor(dialog.current)}>Edit newsletter</Button>
      </div>
      <p role="status">Title: {saved[0].value}</p>
      <Dialog
        ref={dialog}
        stickyHeader={stickyHeader}
        stickyActions={stickyActions}
        placement={placements.find((item) => item.value === placement)?.value}
        aria-labelledby="edit-title"
        aria-describedby="newsletter-details"
      >
        <NewsletterForm
          stickyHeader={stickyHeader}
          stickyActions={stickyActions}
          onClose={() => dialog.current?.requestClose()}
          onSave={setSaved}
        />
      </Dialog>
    </>
  );
}
