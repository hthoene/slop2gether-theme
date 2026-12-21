import { useEffect, useState } from 'react';
import {
  Button,
  Card,
  DescriptionList,
  FormField,
  PageHeader,
  SidebarItem,
  SideNavigation,
  Stack,
  Switch,
  Tabs,
  TextField,
  Typography,
} from '@slop2gether/react';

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
      width="24"
      height="24"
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

function ListLinks({ current }: { current: string }) {
  return lists.map(({ id, title, count, icon }) => (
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
  ));
}

type Sender = { name: string; email: string };

function SenderActions({ saveCount }: { saveCount: number }) {
  return (
    <Stack direction="row" gap="small" justify="end">
      <span className="dispatch-status" role="status">
        {saveCount > 0 && <span key={saveCount}>Saved</span>}
      </span>
      <Button type="reset">Reset</Button>
      <Button variant="primary" type="submit" data-saved={saveCount > 0}>
        Save changes
      </Button>
    </Stack>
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
      <Stack gap="large">
        <FormField label="Sender name" hint="The name readers see in their inbox.">
          <TextField
            name="sender"
            required
            value={draft.name}
            onChange={(event) => onEdit({ ...draft, name: event.currentTarget.value })}
          />
        </FormField>
        <FormField label="Reply-to email" hint="Replies go to this address.">
          <TextField
            name="email"
            type="email"
            required
            value={draft.email}
            onChange={(event) => onEdit({ ...draft, email: event.currentTarget.value })}
          />
        </FormField>
        <SenderActions saveCount={saveCount} />
      </Stack>
    </form>
  );
}

function SenderSettings({ list, ...props }: SenderFormProps & { list: (typeof lists)[number] }) {
  const { sender, draft } = props;
  return (
    <main>
      <Stack>
        <PageHeader heading={list.title} description={`${list.count} subscribers`} />
        <Tabs
          label="Newsletter settings"
          items={[
            {
              value: 'sender',
              label: 'Sender details',
              dirty: draft.name !== sender.name || draft.email !== sender.email,
              panel: <SenderForm key={list.id} {...props} />,
            },
            {
              value: 'preview',
              label: 'Preview',
              panel: (
                <Card heading="Message preview">
                  <DescriptionList
                    missingLabel="Not set"
                    items={[
                      { id: 'from', label: 'From', value: draft.name },
                      { id: 'subject', label: 'Subject', value: list.title },
                      { id: 'reply', label: 'Reply to', value: draft.email },
                    ]}
                  />
                </Card>
              ),
            },
          ]}
        />
      </Stack>
    </main>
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
      <Stack className="dispatch-layout" gap="large">
        <header className="dispatch-header">
          <Stack direction="row" justify="space-between" gap="small">
            <Stack direction="row" gap="small">
              <Icon path="M2 10 22 2l-8 20-3-9-9-3Zm9 3L22 2" />
              <Typography as="span" variant="heading">
                Dispatch
              </Typography>
            </Stack>
            <label>
              Dark mode
              <Switch checked={dark} onChange={(event) => setDark(event.currentTarget.checked)} />
            </label>
          </Stack>
        </header>
        <SideNavigation
          label="Newsletters"
          collapseBelow={640}
          items={<ListLinks current={list.id} />}
        >
          <SenderSettings
            list={list}
            sender={sender}
            draft={drafts[list.id] ?? sender}
            onEdit={(value) => setDrafts((prev) => ({ ...prev, [list.id]: value }))}
            onSave={(value) => setSenders((prev) => ({ ...prev, [list.id]: value }))}
          />
        </SideNavigation>
      </Stack>
    </div>
  );
}
