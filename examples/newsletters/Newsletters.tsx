import { useEffect, useState } from 'react';
import { Button, SidebarItem, Switch, TextField } from '@slop2gether/react';
import { Landscape } from './Landscape.js';

const lists = [
  { id: 'studio', title: 'Studio notes', count: 348, icon: 'M4 3h16v18H4z M8 8h8 M8 12h8 M8 16h4' },
  { id: 'releases', title: 'Releases', count: 126, icon: 'M3 4v8l9 9 9-9-9-9H3z M8 8h.1' },
  { id: 'events', title: 'Events', count: 82, icon: 'M3 5h18v16H3z M3 10h18 M8 3v4 M16 3v4' },
  {
    id: 'journal',
    title: 'Field journal',
    count: 57,
    icon: 'M4 3h16v18H4z M9 3v18 M2 8h4 M2 16h4',
  },
];

function Icon({ path }: { path: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}

function useCurrentList() {
  const [list, setList] = useState(lists[0]);
  useEffect(() => {
    function selectList() {
      setList(lists.find(({ id }) => window.location.hash === '#' + id) ?? lists[0]);
    }
    selectList();
    window.addEventListener('hashchange', selectList);
    return () => window.removeEventListener('hashchange', selectList);
  }, []);
  return list;
}

function ListNavigation({ current }: { current: string }) {
  return (
    <nav aria-label="Newsletters">
      <h2>Newsletters</h2>
      {lists.map(({ id, title, count, icon }) => (
        <SidebarItem
          key={id}
          href={'#' + id}
          icon={<Icon path={icon} />}
          count={count}
          aria-label={`${title}, ${count} subscribers`}
          aria-current={current === id ? 'page' : undefined}
        >
          {title}
        </SidebarItem>
      ))}
    </nav>
  );
}

type Sender = { name: string; email: string };

function SenderActions({ saveCount }: { saveCount: number }) {
  return (
    <footer>
      <span role="status">{saveCount > 0 && <span key={saveCount}>Changes saved</span>}</span>
      <Button type="reset">Reset</Button>
      <Button variant="primary" type="submit" data-saved={saveCount > 0}>
        <span>Save changes</span>
        <span aria-hidden="true">Saved</span>
      </Button>
    </footer>
  );
}

type SenderFormProps = {
  sender: Sender;
  draft: Sender;
  onEdit: (draft: Sender) => void;
  onSave: (sender: Sender) => void;
};

function SenderForm({ sender, draft, onEdit, onSave }: SenderFormProps) {
  const [saveCount, setSaveCount] = useState(0);

  useEffect(() => {
    if (!saveCount) return;
    const timer = window.setTimeout(() => setSaveCount(0), 2000);
    return () => window.clearTimeout(timer);
  }, [saveCount]);

  return (
    <form
      onChange={() => setSaveCount(0)}
      onSubmit={(event) => {
        event.preventDefault();
        onSave(draft);
        setSaveCount((count) => count + 1);
      }}
      onReset={(event) => {
        event.preventDefault();
        onEdit(sender);
        setSaveCount(0);
      }}
    >
      <label>
        Sender name
        <TextField
          name="sender"
          required
          value={draft.name}
          onChange={(event) => onEdit({ ...draft, name: event.currentTarget.value })}
        />
      </label>
      <label>
        Reply-to email
        <TextField
          name="email"
          type="email"
          required
          value={draft.email}
          onChange={(event) => onEdit({ ...draft, email: event.currentTarget.value })}
        />
      </label>
      <SenderActions saveCount={saveCount} />
    </form>
  );
}

export function Newsletters({ initialMode }: { initialMode: 'keynote' | 'daylight' }) {
  const [dark, setDark] = useState(initialMode === 'keynote');
  const [senders, setSenders] = useState<Record<string, Sender>>({});
  const [drafts, setDrafts] = useState<Record<string, Sender>>({});
  const list = useCurrentList();
  const sender = senders[list.id] ?? { name: 'North Studio', email: list.id + '@north.example' };
  return (
    <div className="dispatch" data-s2g-theme={dark ? 'keynote' : 'daylight'}>
      <div className="dispatch-layout">
        <aside>
          <strong>
            <Icon path="M2 10 22 2l-8 20-3-9-9-3Zm9 3L22 2" />
            Dispatch
          </strong>
          <ListNavigation current={list.id} />
          <label>
            <span>
              Dark mode<small aria-hidden="true">{dark ? 'Keynote' : 'Daylight'}</small>
            </span>
            <Switch checked={dark} onChange={(event) => setDark(event.currentTarget.checked)} />
          </label>
        </aside>
        <main>
          <Landscape />
          <header>
            <h1>{list.title}</h1>
            <span>{list.count} subscribers</span>
          </header>
          <h2>Sender details</h2>
          <p>Choose the name readers see and where their replies go.</p>
          <SenderForm
            key={list.id}
            sender={sender}
            draft={drafts[list.id] ?? sender}
            onEdit={(value) => setDrafts((prev) => ({ ...prev, [list.id]: value }))}
            onSave={(value) => setSenders((prev) => ({ ...prev, [list.id]: value }))}
          />
        </main>
      </div>
    </div>
  );
}
