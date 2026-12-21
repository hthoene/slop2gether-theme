import { useEffect, useRef, useState } from 'react';
import {
  Button,
  Disclosure,
  EmptyState,
  FormField,
  SettingRow,
  SidebarItem,
  Stack,
  Switch,
  TextField,
  Typography,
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
        <Button onClick={() => setCopies(copies - 1)} aria-disabled={adding || copies === 0}>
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
  const [locked, setLocked] = useState(false);
  return (
    <Stack>
      <label className="row">
        Disable Archive
        <Switch checked={locked} onChange={(event) => setLocked(event.currentTarget.checked)} />
      </label>
      <nav aria-label="Folders">
        {['Inbox', 'Drafts', 'Archive'].map((name, i) => (
          <SidebarItem
            key={name}
            href="#folder"
            aria-disabled={name === 'Archive' && locked}
            count={[12, 3, null][i]}
            icon={
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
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
    </Stack>
  );
}

export function DisclosureDemo() {
  const [locked, setLocked] = useState(false);
  const [name, setName] = useState('');
  const error = name.trim() ? null : 'Enter a display name.';

  return (
    <Stack>
      <SettingRow
        label="Lock heading"
        description="Keep the section open or closed. Visible fields stay editable."
      >
        <Switch checked={locked} onChange={(event) => setLocked(event.currentTarget.checked)} />
      </SettingRow>
      <Disclosure summary="Sender details" error={error} aria-disabled={locked}>
        <FormField
          label="Display name"
          error={error}
          hint={error ? undefined : 'Shown in the inbox.'}
        >
          <TextField
            required
            placeholder="Studio notes"
            value={name}
            onChange={(event) => setName(event.currentTarget.value)}
          />
        </FormField>
      </Disclosure>
    </Stack>
  );
}

export function EmptyStateDemo() {
  const [query, setQuery] = useState('Winter');
  const input = useRef<HTMLInputElement>(null);
  const matches = ['Spring', 'Summer', 'Autumn'].filter((item) =>
    item.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <Stack>
      <FormField label="Find a collection">
        <TextField
          type="search"
          ref={input}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </FormField>
      <Typography variant="caption" role="status">
        <bdi>{matches.length} collections found</bdi>
      </Typography>
      {matches.length ? (
        <ul>
          {matches.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : (
        <EmptyState
          headingAs="h3"
          heading="No matches"
          description="Try a different season."
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="10" cy="10" r="7" />
              <path d="m15 15 6 6" />
            </svg>
          }
          action={
            <Button
              variant="primary"
              onClick={() => {
                setQuery('');
                input.current?.focus();
              }}
            >
              Clear search
            </Button>
          }
        />
      )}
    </Stack>
  );
}
