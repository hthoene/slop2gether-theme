import { useState } from 'react';
import { Button, FormField, Stack, TextField, Typography } from '@slop2gether/react';
import type { Example } from './gallery';

function StackDemo() {
  const [saved, setSaved] = useState({ title: 'Street photography', venue: 'North Pier Studio' });
  const [draft, setDraft] = useState(saved);
  const [message, setMessage] = useState('Local preview');

  return (
    <form
      onChange={() => setMessage('Editing draft')}
      onSubmit={(event) => {
        event.preventDefault();
        setSaved(draft);
        setMessage('Saved in preview');
      }}
    >
      <Stack>
        <FormField label="Workshop title">
          <TextField
            required
            value={draft.title}
            onChange={(event) => setDraft({ ...draft, title: event.target.value })}
          />
        </FormField>
        <FormField label="Venue">
          <TextField
            required
            value={draft.venue}
            onChange={(event) => setDraft({ ...draft, venue: event.target.value })}
          />
        </FormField>
        <Stack direction="row" gap="small" justify="end">
          <Button
            onClick={() => {
              setDraft(saved);
              setMessage('Changes reverted');
            }}
          >
            Revert changes
          </Button>
          <Button type="submit" variant="primary">
            Save workshop
          </Button>
        </Stack>
        <Typography role="status" variant="caption">
          {message}
        </Typography>
      </Stack>
    </form>
  );
}

export default {
  group: 'Layout',
  render: StackDemo,
  icon: 'M3 3h18v4H3z M3 10h18v4H3z M3 17h7v4H3z M13 17h8v4h-8z',
} satisfies Example;
