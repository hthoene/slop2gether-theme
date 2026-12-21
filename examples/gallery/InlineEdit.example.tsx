import { useState } from 'react';
import { InlineEdit, Switch } from '@slop2gether/react';
import type { Example } from './gallery';

type TeamFieldProps = {
  readOnly: boolean;
  offline: boolean;
  multiline?: boolean;
};

function TeamField({ readOnly, offline, multiline = false }: TeamFieldProps) {
  const [value, setValue] = useState(multiline ? '' : 'Garden Club');
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  return (
    <InlineEdit
      label={multiline ? 'Description' : 'Team name'}
      emptyLabel={multiline ? 'No description' : undefined}
      readOnly={readOnly}
      saveDisabledReason={offline ? 'Connection lost. Reconnect to save.' : null}
      multiline={multiline}
      maxLength={multiline ? 120 : 24}
      characterCount
      value={value}
      draft={draft}
      hint={
        readOnly
          ? 'Turn off Read only to continue editing this draft.'
          : multiline
            ? 'Optional. Enter starts a new line. Save with Ctrl+Enter or Cmd+Enter.'
            : 'Use at least three characters.'
      }
      error={error}
      onDraftChange={(next) => {
        setDraft(next);
        setError(null);
      }}
      onSave={(next) => {
        const trimmed = next.trim();
        if (!multiline && trimmed.length < 3) {
          setError('Enter a longer team name.');
          return;
        }
        setValue(multiline && trimmed ? next : trimmed);
        setDraft(null);
      }}
    />
  );
}

function InlineEditDemo() {
  const [readOnly, setReadOnly] = useState(false);
  const [offline, setOffline] = useState(false);

  return (
    <div className="field-demo">
      <label className="row">
        Read only
        <Switch checked={readOnly} onChange={(event) => setReadOnly(event.currentTarget.checked)} />
      </label>
      <label className="row">
        Simulate connection loss
        <Switch checked={offline} onChange={(event) => setOffline(event.currentTarget.checked)} />
      </label>
      <TeamField readOnly={readOnly} offline={offline} />
      <TeamField readOnly={readOnly} offline={offline} multiline />
    </div>
  );
}

export default {
  group: 'Fields',
  render: InlineEditDemo,
  icon: 'M15 5l4 4 M4 16L17 3l4 4L8 20l-5 1z M13 20h8',
} satisfies Example;
