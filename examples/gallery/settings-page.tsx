import { useRef, useState } from 'react';
import {
  Button,
  Divider,
  FormSaveBar,
  Select,
  SettingRow,
  Stack,
  Switch,
  Tabs,
  TextField,
} from '@slop2gether/react';

const initialSettings = {
  displayName: 'Alex Morgan',
  role: 'Product designer',
  showActivity: true,
  digest: 'weekly',
  mentions: true,
  replies: false,
};

type Settings = typeof initialSettings;
type SectionProps = { draft: Settings; edit: (changes: Partial<Settings>) => void };

function Profile({ draft, edit }: SectionProps) {
  return (
    <Stack>
      <SettingRow label="Display name" description="Shown next to your comments.">
        <TextField
          value={draft.displayName}
          onChange={(event) => edit({ displayName: event.target.value })}
        />
      </SettingRow>
      <Divider />
      <SettingRow label="Job title" description="Visible in the team directory.">
        <TextField value={draft.role} onChange={(event) => edit({ role: event.target.value })} />
      </SettingRow>
      <Divider />
      <SettingRow label="Online status" description="Let teammates see when you’re active.">
        <Switch
          checked={draft.showActivity}
          onChange={(event) => edit({ showActivity: event.target.checked })}
        />
      </SettingRow>
    </Stack>
  );
}

function Alerts({ draft, edit }: SectionProps) {
  return (
    <Stack>
      <SettingRow label="Email digest" description="Get a summary of workspace activity.">
        <Select value={draft.digest} onChange={(event) => edit({ digest: event.target.value })}>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="off">Off</option>
        </Select>
      </SettingRow>
      <Divider />
      <SettingRow label="Mentions" description="Notify me when someone mentions me.">
        <Switch
          checked={draft.mentions}
          onChange={(event) => edit({ mentions: event.target.checked })}
        />
      </SettingRow>
      <Divider />
      <SettingRow label="Replies" description="Notify me about replies to threads I follow.">
        <Switch
          checked={draft.replies}
          onChange={(event) => edit({ replies: event.target.checked })}
        />
      </SettingRow>
    </Stack>
  );
}

export function SettingsPage() {
  const [saved, setSaved] = useState(initialSettings);
  const [draft, setDraft] = useState(saved);
  const [discarded, setDiscarded] = useState<Settings | null>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const profileChanges = countChanges('displayName', 'role', 'showActivity');
  const alertChanges = countChanges('digest', 'mentions', 'replies');
  const changes = profileChanges + alertChanges;

  function countChanges(...fields: (keyof Settings)[]) {
    return fields.filter((key) => draft[key] !== saved[key]).length;
  }

  function edit(changes: Partial<Settings>) {
    setDiscarded(null);
    setDraft((current) => ({ ...current, ...changes }));
  }

  function focusSection() {
    tabs.current?.querySelector<HTMLButtonElement>('[role="tab"][aria-selected="true"]')?.focus();
  }

  return (
    <form
      aria-label="Workspace settings"
      onSubmit={(event) => {
        event.preventDefault();
        if (!changes) return;
        if (document.activeElement instanceof HTMLButtonElement) focusSection();
        setDiscarded(null);
        setSaved(draft);
      }}
    >
      <Stack>
        <Tabs
          ref={tabs}
          label="Settings sections"
          items={[
            {
              value: 'profile',
              label: 'Profile',
              dirty: profileChanges > 0,
              panel: <Profile draft={draft} edit={edit} />,
            },
            {
              value: 'alerts',
              label: 'Alerts',
              dirty: alertChanges > 0,
              panel: <Alerts draft={draft} edit={edit} />,
            },
          ]}
        />
        <FormSaveBar
          dirty={changes > 0}
          savedLabel={discarded ? 'Changes discarded' : undefined}
          unsavedLabel={changes === 1 ? '1 unsaved change' : `${changes} unsaved changes`}
          saveLabel="Save all"
          discardLabel="Discard all"
          onDiscard={() => {
            setDiscarded(draft);
            setDraft(saved);
          }}
        />
        {discarded && (
          <Button
            autoFocus
            onClick={() => {
              focusSection();
              setDraft(discarded);
              setDiscarded(null);
            }}
          >
            Undo discard
          </Button>
        )}
      </Stack>
    </form>
  );
}
