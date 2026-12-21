import { useLayoutEffect, useRef, useState } from 'react';
import {
  Button,
  DescriptionList,
  Disclosure,
  Divider,
  FormSaveBar,
  ResponsiveGrid,
  Select,
  SettingRow,
  Stack,
  Switch,
  Tabs,
  TextField,
  Typography,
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

const labels = {
  displayName: 'Display name',
  role: 'Job title',
  showActivity: 'Online status',
  digest: 'Email digest',
  mentions: 'Mentions',
  replies: 'Replies',
};

const digestOptions: Record<string, string> = { daily: 'Daily', weekly: 'Weekly', off: 'Off' };

function Profile({ draft, edit }: SectionProps) {
  return (
    <Stack>
      <SettingRow label={labels.displayName} description="Shown next to your comments.">
        <TextField
          value={draft.displayName}
          onChange={(event) => edit({ displayName: event.target.value })}
        />
      </SettingRow>
      <Divider />
      <SettingRow label={labels.role} description="Visible in the team directory.">
        <TextField value={draft.role} onChange={(event) => edit({ role: event.target.value })} />
      </SettingRow>
      <Divider />
      <SettingRow label={labels.showActivity} description="Let teammates see when you’re active.">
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
      <SettingRow label={labels.digest} description="Get a summary of workspace activity.">
        <Select value={draft.digest} onChange={(event) => edit({ digest: event.target.value })}>
          {Object.entries(digestOptions).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </SettingRow>
      <Divider />
      <SettingRow label={labels.mentions} description="Notify me when someone mentions me.">
        <Switch
          checked={draft.mentions}
          onChange={(event) => edit({ mentions: event.target.checked })}
        />
      </SettingRow>
      <Divider />
      <SettingRow label={labels.replies} description="Notify me about replies to threads I follow.">
        <Switch
          checked={draft.replies}
          onChange={(event) => edit({ replies: event.target.checked })}
        />
      </SettingRow>
    </Stack>
  );
}

function settingValue(settings: Settings, field: keyof Settings) {
  if (field === 'digest') return digestOptions[settings.digest];
  const value = settings[field];
  if (typeof value === 'boolean') return value ? 'On' : 'Off';
  return value ? <bdi style={{ whiteSpace: 'pre-wrap' }}>“{value}”</bdi> : <em>Empty</em>;
}

type ChangesProps = SectionProps & {
  fields: (keyof Settings)[];
  saved: Settings;
  focusSection: () => void;
};

function SettingsChanges({ fields, saved, draft, edit, focusSection }: ChangesProps) {
  const list = useRef<HTMLDListElement>(null);
  const pendingFocus = useRef<number | null>(null);

  useLayoutEffect(() => {
    const index = pendingFocus.current;
    if (index === null) return;
    pendingFocus.current = null;
    const buttons = list.current?.querySelectorAll('button');
    const next = buttons?.[index] ?? buttons?.[index - 1];
    if (next) next.focus();
    else focusSection();
  }, [fields, focusSection]);

  if (!fields.length) return null;

  return (
    <Disclosure summary="Review changes">
      <DescriptionList
        ref={list}
        items={fields.map((field, index) => ({
          id: field,
          label: labels[field],
          value: (
            <Stack direction="row" gap="small">
              <ResponsiveGrid
                style={{
                  flex: '1 1 16rem',
                  '--s2g-grid-min-width': '7rem',
                  '--s2g-grid-gap': 'var(--s2g-space-2)',
                }}
              >
                <div>
                  <Typography variant="caption">Saved</Typography>
                  {settingValue(saved, field)}
                </div>
                <div>
                  <Typography variant="caption">New</Typography>
                  {settingValue(draft, field)}
                </div>
              </ResponsiveGrid>
              <Button
                aria-label={`Revert ${labels[field]} to saved value`}
                onClick={() => {
                  pendingFocus.current = index;
                  edit({ [field]: saved[field] });
                }}
              >
                Revert
              </Button>
            </Stack>
          ),
        }))}
      />
    </Disclosure>
  );
}

export function SettingsPage() {
  const [saved, setSaved] = useState(initialSettings);
  const [draft, setDraft] = useState(saved);
  const [discarded, setDiscarded] = useState<Settings | null>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const profileChanges = changedFields('displayName', 'role', 'showActivity');
  const alertChanges = changedFields('digest', 'mentions', 'replies');
  const fields = [...profileChanges, ...alertChanges];
  const changes = fields.length;

  function changedFields(...fields: (keyof Settings)[]) {
    return fields.filter((key) => draft[key] !== saved[key]);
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
              dirty: profileChanges.length > 0,
              panel: <Profile draft={draft} edit={edit} />,
            },
            {
              value: 'alerts',
              label: 'Alerts',
              dirty: alertChanges.length > 0,
              panel: <Alerts draft={draft} edit={edit} />,
            },
          ]}
        />
        <SettingsChanges
          fields={fields}
          saved={saved}
          draft={draft}
          edit={edit}
          focusSection={focusSection}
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
