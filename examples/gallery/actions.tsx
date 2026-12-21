import { useEffect, useRef, useState } from 'react';
import { Button, Disclosure, FormField, SidebarItem, TextField } from '@slop2gether/react';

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
  );
}

export function DisclosureDemo() {
  const [name, setName] = useState('');
  const error = name.trim() ? null : 'Enter a display name.';

  return (
    <Disclosure summary="Sender details" error={error}>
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
