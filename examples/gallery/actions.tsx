import { useEffect, useRef, useState } from 'react';
import { Button } from '@slop2gether/react/button';
import { Disclosure } from '@slop2gether/react/disclosure';
import { EmptyState } from '@slop2gether/react/empty-state';
import { FormField } from '@slop2gether/react/form-field';
import { SettingRow } from '@slop2gether/react/setting-row';
import { SidebarItem } from '@slop2gether/react/sidebar-item';
import { Stack } from '@slop2gether/react/stack';
import { Switch } from '@slop2gether/react/switch';
import { TextField } from '@slop2gether/react/text-field';
import { Typography } from '@slop2gether/react/typography';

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

const collections = ['Spring', 'Summer', 'Autumn'];
const alternatives = new Intl.ListFormat('en-GB', { type: 'disjunction' }).format(collections);

export function EmptyStateDemo() {
  const [query, setQuery] = useState('Winter');
  const input = useRef<HTMLInputElement>(null);
  const term = query.trim();
  const matches = collections.filter((item) => item.toLowerCase().includes(term.toLowerCase()));

  return (
    <Stack style={{ '--s2g-stack-gap': 'var(--s2g-space-4)' }}>
      <FormField label="Find a collection">
        <TextField
          type="search"
          ref={input}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </FormField>
      <div role="status">
        {matches.length ? (
          <Typography variant="caption">
            <bdi>
              {matches.length} {matches.length === 1 ? 'collection' : 'collections'} found
            </bdi>
          </Typography>
        ) : (
          <EmptyState
            compact
            headingAs="h3"
            heading={`No collections for “\u2068${term}\u2069”`}
            description={`Try ${alternatives}.`}
          />
        )}
      </div>
      {matches.length ? (
        <ul>
          {matches.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : (
        <Button
          style={{ alignSelf: 'start' }}
          onClick={() => {
            setQuery('');
            input.current?.focus();
          }}
        >
          Show all collections
        </Button>
      )}
    </Stack>
  );
}
