import { useState } from 'react';
import { Notice, SegmentedControl } from '@slop2gether/react';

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
  const visible = notices.filter(({ variant }) => selected === 'all' || selected === variant);
  return (
    <>
      <SegmentedControl
        label="Notice type"
        value={selected}
        onValueChange={setSelected}
        items={[
          { value: 'all', label: 'All' },
          ...notices.map((notice) => ({ value: notice.variant, label: notice.name })),
        ]}
      />
      <div className="field-demo" role="status">
        {visible.map(({ variant, label, message }) => (
          <Notice key={variant} variant={variant} label={label}>
            {message}
          </Notice>
        ))}
      </div>
    </>
  );
}
