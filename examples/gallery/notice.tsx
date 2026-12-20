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
  const [variant, setVariant] = useState<string>(notices[0].variant);
  const selected = notices.find((notice) => notice.variant === variant) ?? notices[0];
  return (
    <>
      <SegmentedControl
        label="Notice type"
        value={variant}
        onValueChange={setVariant}
        items={notices.map((notice) => ({ value: notice.variant, label: notice.name }))}
      />
      <Notice variant={selected.variant} label={selected.label} role="status">
        {selected.message}
      </Notice>
    </>
  );
}
