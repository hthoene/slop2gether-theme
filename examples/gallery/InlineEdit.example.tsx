import { useState } from 'react';
import { InlineEdit, Switch } from '@slop2gether/react';
import type { Example } from './gallery';

type TeamFieldProps = {
  readOnly: boolean;
  offline: boolean;
  multiline?: boolean;
};

function TeamField({ readOnly, offline, multiline = false }: TeamFieldProps) {
  const [value, setValue] = useState(
    multiline
      ? 'We grow herbs for the community kitchen.\n\nJoin us on Saturdays at 10.'
      : 'Garden Club',
  );
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  return (
    <InlineEdit
      label={multiline ? 'Description' : 'Team name'}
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
            ? 'Use at least three characters. Enter starts a new line. Save with Ctrl+Enter or Cmd+Enter.'
            : 'Use at least three characters.'
      }
      error={error}
      onDraftChange={(next) => {
        setDraft(next);
        setError(null);
      }}
      onSave={(next) => {
        if (next.trim().length < 3) {
          setError(multiline ? 'Enter a longer description.' : 'Enter a longer team name.');
          return;
        }
        setValue(multiline ? next : next.trim());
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
