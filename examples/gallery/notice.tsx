import { useState } from 'react';
import { Notice } from '@slop2gether/react';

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
  const [selected, setSelected] = useState<(typeof notices)[number]>(notices[0]);
  return (
    <>
      <div className="segments" role="group" aria-label="Notice type">
        {notices.map((notice) => (
          <button
            key={notice.variant}
            aria-pressed={notice === selected}
            onClick={() => setSelected(notice)}
          >
            {notice.name}
          </button>
        ))}
      </div>
      <Notice variant={selected.variant} label={selected.label} role="status">
        {selected.message}
      </Notice>
    </>
  );
}
