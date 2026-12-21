import { useRef, useState } from 'react';
import { Button, CommandPalette } from '@slop2gether/react';
import type { Example } from './gallery';

const issues = [
  { title: 'The spring guide', status: 'Draft' },
  { title: 'Studio visits', status: 'Scheduled' },
  { title: 'A new workspace', status: 'Sent' },
];

function CommandPaletteDemo() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [filter, setFilter] = useState('All');
  const [reverse, setReverse] = useState(false);
  const visible = issues.filter(({ status }) => filter === 'All' || status === filter);
  if (reverse) visible.reverse();

  return (
    <>
      <Button
        aria-haspopup="dialog"
        onClick={(event) => {
          event.currentTarget.focus();
          dialog.current?.showModal();
        }}
      >
        Open commands
      </Button>
      <CommandPalette
        ref={dialog}
        label="Newsletter commands"
        items={[
          { value: 'All', label: 'Show all issues', keywords: 'reset filter' },
          { value: 'Draft', label: 'Show drafts' },
          { value: 'Scheduled', label: 'Show scheduled issues' },
          { value: 'Sent', label: 'Show sent issues', keywords: 'published' },
          { value: 'reverse', label: 'Reverse issue order', keywords: 'sort' },
        ]}
        onAction={(action) => {
          if (action === 'reverse') setReverse(!reverse);
          else setFilter(action);
        }}
      />
      <div role="status">
        {visible.map(({ title, status }) => (
          <div key={title}>
            {title} · {status}
          </div>
        ))}
      </div>
    </>
  );
}

export default {
  group: 'Actions',
  render: CommandPaletteDemo,
  icon: 'M3 4h18v16H3z M7 9l3 3-3 3 M13 15h4',
} satisfies Example;
