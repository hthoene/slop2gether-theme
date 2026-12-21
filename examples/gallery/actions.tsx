import { useEffect, useRef, useState } from 'react';
import {
  Button,
  DateField,
  Dialog,
  Disclosure,
  FormField,
  SegmentedControl,
  SidebarItem,
  Switch,
  Tabs,
  TextField,
} from '@slop2gether/react';

export function ButtonDemo() {
  const [copies, setCopies] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (!adding) return;
    const timer = window.setTimeout(() => {
      setCopies((count) => count + 1);
      setAdding(false);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [adding]);

  return (
    <>
      <div className="row">
        <Button variant="primary" loading={adding} onClick={() => setAdding(true)}>
          Add copy
        </Button>
        <Button onClick={() => setCopies(copies - 1)} disabled={adding || copies === 0}>
          Remove one
        </Button>
        <Button
          variant="destructive"
          onClick={() => setCopies(0)}
          disabled={adding || copies === 0}
        >
          Permanently delete all copies
        </Button>
      </div>
      <p role="status">{adding ? 'Adding copy…' : `Copies: ${copies}`}</p>
    </>
  );
}

export function SidebarDemo() {
  const [folder, setFolder] = useState('Inbox');
  return (
    <nav aria-label="Folders">
      {['Inbox', 'Drafts', 'Archive'].map((name, i) => (
        <SidebarItem
          key={name}
          href="#folder"
          count={[12, 3, null][i]}
          icon={
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
            >
              <path d="M3 5h7l2 3h9v12H3z" />
            </svg>
          }
          aria-current={folder === name ? 'page' : undefined}
          onClick={(event) => {
            event.preventDefault();
            setFolder(name);
          }}
        >
          {name}
        </SidebarItem>
      ))}
      <p role="status" id="folder">
        Viewing {folder}
      </p>
    </nav>
  );
}

export function TabsDemo() {
  const [vertical, setVertical] = useState(false);
  const [manual, setManual] = useState(false);
  const [french, setFrench] = useState(false);
  const [counts, setCounts] = useState(true);
  return (
    <div className="field-demo">
      <div className="settings">
        <label>
          Vertical tabs
          <Switch
            checked={vertical}
            onChange={(event) => setVertical(event.currentTarget.checked)}
          />
        </label>
        <label>
          Wait for Enter or Space
          <Switch checked={manual} onChange={(event) => setManual(event.currentTarget.checked)} />
        </label>
        <label>
          Enable French
          <Switch checked={french} onChange={(event) => setFrench(event.currentTarget.checked)} />
        </label>
        <label>
          Show recipient counts
          <Switch checked={counts} onChange={(event) => setCounts(event.currentTarget.checked)} />
        </label>
      </div>
      <Tabs
        label="Draft language"
        orientation={vertical ? 'vertical' : 'horizontal'}
        activationMode={manual ? 'manual' : 'automatic'}
        items={['English', 'French', 'Spanish'].map((language, index) => ({
          value: language,
          label: language,
          count: counts ? [128, 36, 0][index] : null,
          disabled: language === 'French' && !french,
          panel: (
            <div className="field-demo">
              <FormField label={language + ' subject'}>
                <TextField placeholder="Write a draft" />
              </FormField>
              <FormField label="Send on">
                <DateField name={language + '-date'} defaultValue="2027-06-12" />
              </FormField>
            </div>
          ),
        }))}
      />
    </div>
  );
}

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

function NewsletterBody({
  draft,
  setDraft,
}: {
  draft: typeof newsletterFields;
  setDraft: (fields: typeof newsletterFields) => void;
}) {
  return (
    <div className="s2g-dialog-body">
      <h2 className="s2g-dialog-title" id="edit-title">
        Newsletter details
      </h2>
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
    </div>
  );
}

export function DialogDemo() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [placement, setPlacement] = useState('bottom');
  const [sticky, setSticky] = useState(true);
  const [saved, setSaved] = useState(newsletterFields);
  const [draft, setDraft] = useState(saved);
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
            Keep actions visible
            <Switch checked={sticky} onChange={(event) => setSticky(event.currentTarget.checked)} />
          </label>
        </div>
        <Button onClick={() => dialog.current?.showModal()}>Edit newsletter</Button>
      </div>
      <p role="status">Title: {saved[0].value}</p>
      <Dialog
        ref={dialog}
        stickyActions={sticky}
        placement={placements.find((item) => item.value === placement)?.value}
        aria-labelledby="edit-title"
        aria-describedby="newsletter-details"
      >
        <form className="s2g-dialog-form" method="dialog" onSubmit={() => setSaved(draft)}>
          <NewsletterBody draft={draft} setDraft={setDraft} />
          <div className="s2g-dialog-actions">
            <Button onClick={() => dialog.current?.requestClose()}>Close</Button>
            <Button type="submit" variant="primary" disabled={!draft[0].value.trim()}>
              Save changes
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}

export function DisclosureDemo() {
  return (
    <Disclosure summary="Sender details">
      <FormField label="Display name">
        <TextField defaultValue="Studio notes" />
      </FormField>
    </Disclosure>
  );
}

export function EmptyStateDemo() {
  const [query, setQuery] = useState('Winter');
  const input = useRef<HTMLInputElement>(null);
  const matches = ['Spring', 'Summer', 'Autumn'].filter((item) =>
    item.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <FormField label="Find a collection">
        <TextField
          type="search"
          ref={input}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </FormField>
      <p role="status">
        <bdi>{matches.length} collections found</bdi>
      </p>
      {matches.length ? (
        <ul>
          {matches.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : (
        <div className="s2g-empty-state">
          <h3 className="s2g-empty-state-title">No matches</h3>
          <p className="s2g-empty-state-description">Try a different season.</p>
          <div className="s2g-empty-state-action">
            <Button
              onClick={() => {
                setQuery('');
                input.current?.focus();
              }}
            >
              Clear search
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
