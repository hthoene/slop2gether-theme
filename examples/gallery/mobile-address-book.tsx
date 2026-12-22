import { useId, useLayoutEffect, useRef, useState } from 'react';
import {
  AlphabeticalIndex,
  Button,
  CopyButton,
  DescriptionList,
  MobileNavigationStack,
  MobileSearch,
  type MobileStackScreen,
  Stack,
  Typography,
} from '@slop2gether/react';
import { ContactEditor } from './contact-editor';
import { crew, type Contact } from './orchard-crew';

const padding = 'var(--s2g-space-4)';
const divider = 'var(--s2g-border-width) solid var(--s2g-border)';
const blank: Contact = { id: 'new', first: '', surname: '', role: '', extension: '' };
type DirectoryProps = { contacts: Contact[]; open: (id: string) => void };

function fold(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase();
}

function Directory({ contacts, open }: DirectoryProps) {
  const groups = new Map<string, Contact[]>();
  for (const contact of contacts) {
    const letter = Array.from(fold(contact.surname))[0] || '#';
    if (!groups.has(letter)) groups.set(letter, []);
    groups.get(letter)!.push(contact);
  }
  return (
    <AlphabeticalIndex
      label="Crew contacts"
      indexLabel="Jump to surname"
      heading="h4"
      style={{ '--s2g-alphabetical-index-height': '100%' }}
      groups={Array.from(groups, ([letter, members]) => ({
        id: letter,
        label: letter,
        children: (
          <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
            {members.map(({ id, first, surname, role, extension }) => (
              <li key={id} style={{ borderBlockEnd: divider }}>
                <Button
                  onClick={() => open(id)}
                  style={{
                    inlineSize: '100%',
                    flexWrap: 'wrap',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    textAlign: 'start',
                    textWrap: 'wrap',
                    border: 0,
                    borderRadius: 0,
                    paddingBlock: 'var(--s2g-space-2)',
                    rowGap: 0,
                  }}
                >
                  <span style={{ flex: '1 1 7rem', minInlineSize: 0 }}>
                    {first} <strong>{surname}</strong>
                    <Typography as="span" variant="caption" style={{ display: 'block' }}>
                      {role}
                    </Typography>
                  </span>
                  <span>Ext. {extension}</span>
                </Button>
              </li>
            ))}
          </ul>
        ),
      }))}
    />
  );
}

function CrewSearch({ contacts, open, inDetails }: DirectoryProps & { inDetails: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const result = useRef<HTMLButtonElement | null>(null);
  const [query, setQuery] = useState('');
  const [recent, setRecent] = useState<string[]>([]);
  const terms = fold(query.trim()).split(/\s+/);
  const matches = contacts.filter(({ first, surname, role, extension }) => {
    const text = fold(`${first} ${surname} ${role} ${extension}`);
    return terms.every((term) => text.includes(term));
  });

  useLayoutEffect(() => {
    if (inDetails || !result.current) return;
    dialog.current?.showModal();
    result.current.focus({ preventScroll: true });
    result.current = null;
  }, [inDetails]);

  return (
    <>
      <button
        type="button"
        aria-label="Search crew"
        title="Search crew"
        aria-haspopup="dialog"
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true });
          dialog.current?.showModal();
        }}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="10" cy="10" r="7" />
          <path d="M15 15l6 6" />
        </svg>
      </button>
      <MobileSearch
        ref={dialog}
        label="Name, role or extension"
        backLabel="Back to directory"
        query={query}
        onQueryChange={setQuery}
        recent={recent}
        onSearch={(value) =>
          setRecent([value, ...recent.filter((item) => fold(item) !== fold(value))].slice(0, 3))
        }
        onRemove={(value) => setRecent(recent.filter((item) => item !== value))}
        suggestionsLabel="Find a desk"
        suggestions={['Stage door', 'Lighting', 'Wardrobe', 'Box office']}
        results={matches.map(({ id, first, surname, role, extension }) => ({
          value: id,
          label: `${first} ${surname}`,
          detail: `${role} · Ext. ${extension}`,
        }))}
        onClickCapture={(event) => {
          if (query.trim() && event.target instanceof Element) {
            result.current = event.target.closest('li button');
          }
        }}
        onSelect={open}
      />
    </>
  );
}

export function MobileAddressBook() {
  const [contacts, setContacts] = useState(crew);
  const [selected, select] = useState<string>();
  const [editing, edit] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, Contact>>({});
  const formId = useId();
  const active = contacts.find(({ id }) => id === selected);
  const current = active ?? blank;
  const path: MobileStackScreen[] = [];

  function save(contact: Contact) {
    const saved = { ...contact, id: active?.id ?? String(contacts.length) };
    const next = contacts.filter(({ id }) => id !== saved.id);
    next.push(saved);
    next.sort(
      (a, b) => a.surname.localeCompare(b.surname, 'en') || a.first.localeCompare(b.first, 'en'),
    );
    setContacts(next);
    const remaining = { ...drafts };
    delete remaining[contact.id];
    setDrafts(remaining);
    select(saved.id);
    edit(false);
  }

  if (active) {
    path.push({
      id: active.id,
      heading: 'Crew contact',
      actions: (
        <button type="button" onClick={() => edit(true)}>
          Edit
        </button>
      ),
      children: (
        <Stack style={{ padding }} gap="large">
          <Typography as="h4" variant="title">
            {active.first} {active.surname}
          </Typography>
          <DescriptionList
            items={[
              { id: 'role', label: 'Role', value: active.role },
              { id: 'extension', label: 'Desk extension', value: active.extension },
            ]}
          />
          <CopyButton text={active.extension}>Copy extension</CopyButton>
          {drafts[active.id] && (
            <Typography variant="caption">Edit to resume your draft.</Typography>
          )}
        </Stack>
      ),
    });
  }
  if (editing) {
    path.push({
      id: 'editor',
      heading: active ? 'Edit contact' : 'New contact',
      actions: (
        <button type="submit" form={formId}>
          Save
        </button>
      ),
      children: (
        <ContactEditor
          formId={formId}
          draft={drafts[current.id] ?? current}
          change={(draft) => setDrafts({ ...drafts, [draft.id]: draft })}
          save={save}
        />
      ),
    });
  }

  return (
    <MobileNavigationStack
      headingAs="h3"
      root={{
        id: 'directory',
        heading: 'Orchard Theatre',
        actions: (
          <>
            <CrewSearch contacts={contacts} open={select} inDetails={!!active} />
            <button
              type="button"
              aria-label="Add contact"
              title="Add contact"
              onClick={() => edit(true)}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M12 3v18M3 12h18" />
              </svg>
            </button>
          </>
        ),
        children: <Directory contacts={contacts} open={select} />,
      }}
      path={path}
      onBack={() => (editing ? edit(false) : select(undefined))}
      style={{
        '--s2g-mobile-navigation-height': 'clamp(16rem, 76dvh, 37rem)',
        '--s2g-control-height': '2.75rem',
        maxInlineSize: '26rem',
        marginInline: 'auto',
        border: divider,
        borderRadius: 'var(--s2g-radius-lg)',
        overflow: 'clip',
      }}
    />
  );
}
