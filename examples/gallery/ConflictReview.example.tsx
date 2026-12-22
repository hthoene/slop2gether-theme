import { useState } from 'react';
import { Button, ConflictReview, Stack, type ConflictChoices } from '@slop2gether/react';
import type { Example } from './gallery';

const mine = { label: 'This tablet', person: 'Oda Lindqvist (you)', time: '14:20' };
const theirs = { label: 'Shared list', person: 'Ravi Menon', time: '14:05' };

function BellConflict() {
  const [choices, setChoices] = useState<ConflictChoices>({});
  const [saved, setSaved] = useState(false);
  if (saved) {
    return (
      <Stack>
        <p role="status">Your decision about the tenor bell is saved.</p>
        <Button autoFocus onClick={() => setSaved(false)}>
          Change decision
        </Button>
      </Stack>
    );
  }
  return (
    <ConflictReview
      label="Tenor bell"
      mine={mine}
      theirs={theirs}
      fields={[
        { id: 'weight', label: 'Weight', mine: '612 kg', theirs: '621 kg' },
        {
          id: 'note',
          label: 'Note',
          mine: 'Hairline crack at the lip, about a hand wide. Do not ring.',
          theirs: 'Hairline crack at the lip, on the east side. Ring by hand only.',
          both: 'Yours first, then the shared note',
        },
      ]}
      settled={[
        { id: 'year', label: 'Cast', value: '1748', detail: 'The same in both' },
        { id: 'clapper', label: 'Clapper', value: 'Replaced', detail: 'Only Ravi changed this' },
      ]}
      choices={choices}
      onChoicesChange={setChoices}
      onApply={() => setSaved(true)}
      labels={{ whole: 'Whole entry', settled: 'No decision needed' }}
    />
  );
}

export default {
  group: 'Data',
  icon: 'M12 21v-7 M12 14 5 7 M5 12V7h5 M12 14l7-7 M14 7h5v5',
  fullWidth: true,
  render: BellConflict,
} satisfies Example;
