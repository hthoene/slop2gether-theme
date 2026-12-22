import { useRef, useState } from 'react';
import {
  BottomSheet,
  Button,
  DescriptionList,
  FormField,
  Stack,
  Textarea,
  Typography,
} from '@slop2gether/react';
import type { Example } from './gallery';

const pickup = [
  { id: 'load', label: 'Collect', value: '2 padded crates · 14 kg total' },
  { id: 'contents', label: 'Contents', value: 'Glazed bowls for the night market' },
  {
    id: 'access',
    label: 'Loading bay',
    value: 'Enter from Reed Street. Ring the bell at the blue gate.',
  },
  {
    id: 'handling',
    label: 'Handling',
    value: 'Keep both crates upright. Strap them side by side.',
  },
  { id: 'return', label: 'Return', value: 'Leave the empty crates at the kiln door by 17:00.' },
];

function PickupAddress({ as }: { as: 'h3' | 'h4' }) {
  return (
    <>
      <Typography as={as} variant="heading">
        Kiln Lane Pottery
      </Typography>
      <p>10:40–11:00 · 18 Reed Street</p>
    </>
  );
}

function PickupDemo() {
  const sheet = useRef<HTMLDialogElement>(null);
  const [note, setNote] = useState('Bring the folding trolley.');
  const [draft, setDraft] = useState(note);

  function save() {
    setNote(draft);
    sheet.current?.close();
  }

  return (
    <Stack align="start">
      <Stack gap="small">
        <Typography variant="caption">Market pickups · Stop 4 of 7</Typography>
        <PickupAddress as="h4" />
        <p role="status">{note || 'No driver note.'}</p>
      </Stack>
      <Button
        onClick={(event) => {
          event.currentTarget.focus();
          sheet.current?.showModal();
        }}
      >
        Pickup details
      </Button>
      <BottomSheet
        ref={sheet}
        heading="Stop 4"
        actions={
          <Button variant="primary" onClick={save}>
            Save note
          </Button>
        }
      >
        <Stack gap="small">
          <PickupAddress as="h3" />
        </Stack>
        <FormField label="Driver note" hint="Closing keeps your draft until you leave this page.">
          <Textarea
            rows={2}
            value={draft}
            onChange={(event) => setDraft(event.currentTarget.value)}
          />
        </FormField>
        <DescriptionList items={pickup} />
      </BottomSheet>
    </Stack>
  );
}

export default {
  group: 'Actions',
  render: PickupDemo,
  icon: 'M3 4h18v16H3z M3 11h18 M10 14h4',
} satisfies Example;
