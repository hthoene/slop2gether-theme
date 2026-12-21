import { useState } from 'react';
import { InlineEdit } from '@slop2gether/react';
import type { Example } from './gallery';

function InlineEditDemo() {
  const [name, setName] = useState('Garden Club');
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  return (
    <InlineEdit
      label="Team name"
      value={name}
      draft={draft}
      hint="Use at least three characters."
      error={error}
      onDraftChange={(next) => {
        setDraft(next);
        setError(null);
      }}
      onSave={(next) => {
        if (next.trim().length < 3) {
          setError('Enter a longer team name.');
          return;
        }
        setName(next.trim());
        setDraft(null);
      }}
    />
  );
}

export default {
  group: 'Fields',
  render: InlineEditDemo,
  icon: 'M15 5l4 4 M4 16L17 3l4 4L8 20l-5 1z M13 20h8',
} satisfies Example;
