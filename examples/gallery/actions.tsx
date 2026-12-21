import { useEffect, useRef, useState } from 'react';
import {
  Button,
  Dialog,
  Disclosure,
  FormField,
  SegmentedControl,
  SidebarItem,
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
  return (
    <Tabs
      label="Draft language"
      items={['English', 'French'].map((language) => ({
        value: language,
        label: language,
        panel: (
          <FormField label={language + ' subject'}>
            <TextField placeholder="Write a draft" />
          </FormField>
        ),
      }))}
    />
  );
}

const placements = [
  { value: 'start', label: 'Start' },
  { value: 'center', label: 'Center' },
  { value: 'end', label: 'End' },
] as const;

export function DialogDemo() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [placement, setPlacement] = useState('end');
  const [title, setTitle] = useState('Studio notes');
  const [draft, setDraft] = useState(title);
  return (
    <>
      <div className="field-demo">
        <SegmentedControl
          label="Dialog placement"
          items={placements}
          value={placement}
          onValueChange={setPlacement}
        />
        <Button onClick={() => dialog.current?.showModal()}>Edit title</Button>
      </div>
      <p role="status">Title: {title}</p>
      <Dialog
        ref={dialog}
        placement={placements.find((item) => item.value === placement)?.value}
        aria-labelledby="edit-title"
        aria-describedby="newsletter-details"
      >
        <h2 className="s2g-dialog-title" id="edit-title">
          Newsletter details
        </h2>
        <p className="s2g-dialog-description" id="newsletter-details">
          Sent every Friday to 348 subscribers.
        </p>
        <form className="s2g-dialog-form" method="dialog" onSubmit={() => setTitle(draft.trim())}>
          <FormField
            label="Title"
            hint="Click or tap outside, press Escape or choose Close to keep your draft."
          >
            <TextField value={draft} required onChange={(event) => setDraft(event.target.value)} />
          </FormField>
          <div className="s2g-dialog-actions">
            <Button onClick={() => dialog.current?.requestClose()}>Close</Button>
            <Button type="submit" variant="primary" disabled={!draft.trim()}>
              Save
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
