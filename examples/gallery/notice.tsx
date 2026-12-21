import { useRef, useState } from 'react';
import {
  Button,
  FormField,
  Notice,
  SegmentedControl,
  Stack,
  Switch,
  TextField,
} from '@slop2gether/react';

const notices = [
  {
    variant: 'info',
    name: 'Information',
    label: 'About exports',
    message: 'Your download includes all notes that match the current filters.',
  },
  {
    variant: 'warning',
    name: 'Warning',
    label: 'Private notes included',
    message: 'Review the exported notes before sharing the file.',
  },
  {
    variant: 'error',
    name: 'Error',
    label: 'Export failed',
    message: 'Your notes are safe. Check your connection and try again.',
  },
] as const;

export function NoticeDemo() {
  const [selected, setSelected] = useState('all');
  const [locked, setLocked] = useState(false);
  const filename = useRef<HTMLInputElement>(null);
  const [dismissed, setDismissed] = useState<string[]>([]);
  const visible = notices.filter(
    ({ variant }) => (selected === 'all' || selected === variant) && !dismissed.includes(variant),
  );

  function updateDismissed(items: string[]) {
    setDismissed(items);
    filename.current?.focus();
  }

  return (
    <form className="field-demo" onSubmit={(event) => event.preventDefault()}>
      <SegmentedControl
        label="Notice type"
        value={selected}
        onValueChange={setSelected}
        items={[
          { value: 'all', label: 'All' },
          ...notices.map((notice) => ({ value: notice.variant, label: notice.name })),
        ]}
      />
      <FormField label="Export file name">
        <TextField ref={filename} defaultValue="notes.csv" />
      </FormField>
      <label className="row">
        Lock close buttons
        <Switch checked={locked} onChange={(event) => setLocked(event.currentTarget.checked)} />
      </label>
      <Stack role="status">
        {visible.map(({ variant, label, message }) => (
          <Notice
            key={variant}
            variant={variant}
            label={label}
            aria-disabled={locked}
            onDismiss={() => updateDismissed([...dismissed, variant])}
          >
            <bdi>{message}</bdi>
          </Notice>
        ))}
      </Stack>
      {dismissed.length > 0 && <Button onClick={() => updateDismissed([])}>Restore notices</Button>}
    </form>
  );
}
