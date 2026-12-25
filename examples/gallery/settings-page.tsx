import { useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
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
      <SettingRow
        label={labels.displayName}
        description="Shown next to your comments."
        error={draft.displayName.trim() ? '' : 'Enter a display name.'}
      >
        <TextField
          name="displayName"
          value={draft.displayName}
          onChange={(event) => edit({ displayName: event.target.value })}
        />
      </SettingRow>
      <Divider />
      <SettingRow label={labels.role} description="Visible in the team directory.">
        <TextField
          name="role"
          value={draft.role}
          onChange={(event) => edit({ role: event.target.value })}
        />
      </SettingRow>
      <Divider />
      <SettingRow label={labels.showActivity} description="Let teammates see when you’re active.">
        <Switch
          name="showActivity"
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
        <Select
          name="digest"
          value={draft.digest}
          onChange={(event) => edit({ digest: event.target.value })}
        >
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
          name="mentions"
          checked={draft.mentions}
          onChange={(event) => edit({ mentions: event.target.checked })}
        />
      </SettingRow>
      <Divider />
      <SettingRow label={labels.replies} description="Notify me about replies to threads I follow.">
        <Switch
          name="replies"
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
  focusField: (field: keyof Settings) => void;
};

function SettingsChanges({ fields, saved, draft, edit, focusSection, focusField }: ChangesProps) {
  const list = useRef<HTMLDListElement>(null);
  const pendingFocus = useRef<number | null>(null);

  useLayoutEffect(() => {
    const index = pendingFocus.current;
    if (index === null) return;
    pendingFocus.current = null;
    const buttons = list.current?.querySelectorAll<HTMLButtonElement>('button[data-revert]');
    const next = buttons?.[index] ?? buttons?.[index - 1];
    if (next) next.focus();
    else focusSection();
  }, [fields, focusSection]);

  if (!fields.length) return null;

  return (
    <Disclosure summary="Review changes">
      <DescriptionList
        ref={list}
        style={{ '--s2g-description-list-label-width': '8rem' }}
        items={fields.map((field, index) => ({
          id: field,
          label: labels[field],
          value: (
            <Stack direction="row" gap="small">
              <ResponsiveGrid
                style={{
                  flex: '1 1 14.5rem',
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
              <Stack direction="row" gap="small">
                <Button aria-label={`Edit ${labels[field]}`} onClick={() => focusField(field)}>
                  Edit
                </Button>
                <Button
                  data-revert=""
                  aria-label={`Revert ${labels[field]} to saved value`}
                  onClick={() => {
                    pendingFocus.current = index;
                    edit({ [field]: saved[field] });
                  }}
                >
                  Revert
                </Button>
              </Stack>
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
  const [section, setSection] = useState('profile');
  const tabs = useRef<HTMLDivElement>(null);
  const profileChanges = changedFields('displayName', 'role', 'showActivity');
  const alertChanges = changedFields('digest', 'mentions', 'replies');
  const fields = [...profileChanges, ...alertChanges];
  const changes = fields.length;
  const changedSections = [
    profileChanges.length && `${profileChanges.length} in Profile`,
    alertChanges.length && `${alertChanges.length} in Alerts`,
  ].filter(Boolean);

  function changedFields(...fields: (keyof Settings)[]) {
    return fields.filter((key) => draft[key] !== saved[key]);
  }

  function edit(changes: Partial<Settings>) {
    setDiscarded(null);
    setDraft((current) => ({ ...current, ...changes }));
  }

  function focusField(field: keyof Settings) {
    flushSync(() => setSection(profileChanges.includes(field) ? 'profile' : 'alerts'));
    tabs.current?.querySelector<HTMLElement>(`[name="${field}"]`)?.focus();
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
        if (!draft.displayName.trim()) {
          focusField('displayName');
          return;
        }
        if (document.activeElement instanceof HTMLButtonElement) focusSection();
        setDiscarded(null);
        setSaved(draft);
      }}
    >
      <Stack>
        <Tabs
          ref={tabs}
          label="Settings sections"
          value={section}
          onValueChange={setSection}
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
          focusField={focusField}
        />
        <FormSaveBar
          dirty={changes > 0}
          savedLabel={discarded ? 'Changes discarded' : undefined}
          unsavedLabel={changes === 1 ? '1 unsaved change' : `${changes} unsaved changes`}
          note={changedSections.join(', ')}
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
