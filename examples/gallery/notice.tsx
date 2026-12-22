import { useRef, useState } from 'react';
import { Button } from '@slop2gether/react/button';
import { FormField } from '@slop2gether/react/form-field';
import { Notice } from '@slop2gether/react/notice';
import { SegmentedControl } from '@slop2gether/react/segmented-control';
import { Stack } from '@slop2gether/react/stack';
import { Switch } from '@slop2gether/react/switch';
import { TextField } from '@slop2gether/react/text-field';

const notices = [
  {
    variant: 'info',
    name: 'Information',
    label: 'Filtered export',
    message: 'Only visible notes will be exported.',
  },
  {
    variant: 'warning',
    name: 'Warning',
    label: 'Private notes included',
    message: 'Review the file before sharing it.',
  },
  {
    variant: 'error',
    name: 'Error',
    label: 'Export failed',
    message: 'Check your connection and try again.',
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
      <Stack role="status" gap="small">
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
