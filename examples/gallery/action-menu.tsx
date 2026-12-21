import { useState } from 'react';
import { ActionMenu } from '@slop2gether/react/action-menu';

const formats = [
  { value: 'pdf', label: 'PDF document' },
  { value: 'md', label: 'Markdown', separatorBefore: true },
  { value: 'txt', label: 'Plain text' },
];

const notes = [
  { title: 'Color studies', day: 12 },
  { title: 'Album cover', day: 8 },
  { title: 'Poster sketches', day: 3 },
];

const orders = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'title', label: 'Title A–Z' },
];

function NoteOrder() {
  const [order, setOrder] = useState(orders[0]);
  const [dates, setDates] = useState(true);
  const sorted = [...notes].sort((a, b) => {
    if (order.value === 'title') return a.title.localeCompare(b.title);
    return order.value === 'oldest' ? a.day - b.day : b.day - a.day;
  });

  return (
    <div className="bar" style={{ width: '100%', alignItems: 'start' }}>
      <div>
        <strong>Sketchbook · {order.label}</strong>
        {sorted.map(({ title, day }) => (
          <p key={title}>
            {title}
            {dates && ` · Sep ${day}`}
          </p>
        ))}
      </div>
      <ActionMenu
        label="View options"
        items={[
          { value: 'order', label: 'Sort by', selectedValue: order.value, options: orders },
          { value: 'dates', label: 'Show dates', checked: dates, separatorBefore: true },
        ]}
        onAction={(value) => {
          const next = orders.find((item) => item.value === value);
          if (next) setOrder(next);
          if (value === 'dates') setDates(!dates);
        }}
      />
    </div>
  );
}

export function ActionMenuDemo() {
  const [pinned, setPinned] = useState(false);
  const [updates, setUpdates] = useState(true);
  const [author, setAuthor] = useState(true);
  const [date, setDate] = useState(false);
  const [status, setStatus] = useState('');

  return (
    <div className="bar" style={{ alignItems: 'end' }}>
      <NoteOrder />
      <p>
        In More actions, type <strong>ex</strong> for Export as or repeat <strong>e</strong> to
        cycle through matches. In Export as, type <strong>pd</strong> for PDF document.
      </p>
      <div style={{ flexBasis: '11em' }}>
        <strong>Studio notes</strong>
        <p>
          {pinned ? 'Pinned' : 'Unpinned'} · {updates ? 'Updates on' : 'Muted'}
          <br />
          {[author && 'Maya Chen', date && 'Sep 8'].filter(Boolean).join(' · ') || 'Details hidden'}
        </p>
        <p role="status">{status || 'No action selected'}</p>
      </div>
      <ActionMenu
        label="More actions"
        style={{ '--s2g-action-menu-width': '16rem' }}
        items={[
          { value: 'pin', label: 'Pin to top', checked: pinned },
          { value: 'updates', label: 'Get updates', checked: updates },
          {
            value: 'details',
            label: 'Edit details',
            children: [
              { value: 'author', label: 'Show author', checked: author },
              { value: 'date', label: 'Show date', checked: date },
            ],
          },
          { value: 'export', label: 'Export as', separatorBefore: true, children: formats },
          {
            value: 'copies',
            label: 'Manage copies',
            children: [
              { value: 'copy', label: 'Save a copy' },
              { value: 'clear', label: 'Delete all copies', variant: 'destructive' },
            ],
          },
          {
            value: 'reset',
            label: 'Reset settings',
            disabled: !pinned && updates && author && !date && !status,
          },
          {
            value: 'delete',
            label: 'Delete note permanently',
            variant: 'destructive',
            separatorBefore: true,
          },
        ]}
        onAction={(action) => {
          const selected = formats.find(({ value }) => value === action);
          if (selected) setStatus(`Export as ${selected.label}`);
          if (action === 'copy') setStatus('Copy saved (demo)');
          if (action === 'clear') setStatus('All copies deleted (demo)');
          if (action === 'delete') setStatus('Note deleted (demo)');
          if (action === 'pin') setPinned(!pinned);
          if (action === 'updates') setUpdates(!updates);
          if (action === 'author') setAuthor(!author);
          if (action === 'date') setDate(!date);
          if (action === 'reset') {
            setPinned(false);
            setUpdates(true);
            setAuthor(true);
            setDate(false);
            setStatus('');
          }
        }}
      />
    </div>
  );
}
