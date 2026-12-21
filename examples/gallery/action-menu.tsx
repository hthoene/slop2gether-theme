import { useState } from 'react';
import { ActionMenu } from '@slop2gether/react/action-menu';

const formats = [
  { value: 'pdf', label: 'PDF document' },
  { value: 'md', label: 'Markdown', separatorBefore: true },
  { value: 'txt', label: 'Plain text' },
];

export function ActionMenuDemo() {
  const [pinned, setPinned] = useState(false);
  const [updates, setUpdates] = useState(true);
  const [author, setAuthor] = useState(true);
  const [date, setDate] = useState(false);
  const [format, setFormat] = useState('');

  return (
    <div className="bar" style={{ alignItems: 'end' }}>
      <div style={{ flexBasis: '11em' }}>
        <strong>Studio notes</strong>
        <p>
          {pinned ? 'Pinned' : 'Unpinned'} · {updates ? 'Updates on' : 'Muted'}
          <br />
          {[author && 'Maya Chen', date && 'Sep 8'].filter(Boolean).join(' · ') || 'Details hidden'}
        </p>
        <p role="status">{format ? `Export as ${format}` : 'No export selected'}</p>
      </div>
      <ActionMenu
        label="More actions"
        items={[
          { value: 'pin', label: 'Pin to top', checked: pinned },
          { value: 'updates', label: 'Get updates', checked: updates },
          {
            value: 'details',
            label: 'Visible details',
            children: [
              { value: 'author', label: 'Show author', checked: author },
              { value: 'date', label: 'Show date', checked: date },
            ],
          },
          { value: 'export', label: 'Export as', separatorBefore: true, children: formats },
          {
            value: 'reset',
            label: 'Reset settings',
            disabled: !pinned && updates && author && !date && !format,
          },
        ]}
        onAction={(action) => {
          const selected = formats.find(({ value }) => value === action);
          if (selected) setFormat(selected.label);
          if (action === 'pin') setPinned(!pinned);
          if (action === 'updates') setUpdates(!updates);
          if (action === 'author') setAuthor(!author);
          if (action === 'date') setDate(!date);
          if (action === 'reset') {
            setPinned(false);
            setUpdates(true);
            setAuthor(true);
            setDate(false);
            setFormat('');
          }
        }}
      />
    </div>
  );
}
