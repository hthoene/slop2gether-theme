import { useState } from 'react';
import { ActionMenu } from '@slop2gether/react/action-menu';
import { Switch } from '@slop2gether/react/switch';

const formats = [
  { value: 'pdf', label: 'PDF document', shortcut: [['Ctrl', 'E'], ['P']] },
  { value: 'md', label: 'Markdown', shortcut: [['Ctrl', 'E'], ['M']], separatorBefore: true },
  { value: 'txt', label: 'Plain text', shortcut: [['Ctrl', 'E'], ['T']] },
];

const notes = [
  { title: 'Color studies', day: 12 },
  { title: 'Album cover', day: 8 },
  { title: 'Poster sketches', day: 3 },
];

const orders = [
  { value: 'newest', label: 'Newest first', shortcut: [['S'], ['N']] },
  { value: 'oldest', label: 'Oldest first', shortcut: [['S'], ['O']] },
  { value: 'title', label: 'Title A–Z', shortcut: [['S'], ['T']] },
];

function SendCopy() {
  const [ignoreAccents, setIgnoreAccents] = useState(false);
  const [locked, setLocked] = useState(false);
  const [recipient, setRecipient] = useState('');

  return (
    <div className="bar" style={{ width: '100%' }}>
      <p>
        Turn on “Ignore accents” and open Send a copy. Type <strong>ev</strong> for Évora studio,
        press Enter to open it, then type <strong>er</strong> for Érica Costa. Press Enter to send.
      </p>
      <div className="field-demo">
        <label className="row">
          Ignore accents
          <Switch
            checked={ignoreAccents}
            onChange={(event) => setIgnoreAccents(event.currentTarget.checked)}
          />
        </label>
        <label className="row">
          Lock sending
          <Switch checked={locked} onChange={(event) => setLocked(event.currentTarget.checked)} />
        </label>
        <p role="status">{recipient ? `Copy sent to ${recipient} (demo)` : 'No copy sent'}</p>
      </div>
      <ActionMenu
        label="Send a copy"
        aria-disabled={locked}
        ignoreAccents={ignoreAccents}
        items={[
          { value: 'Maya Chen', label: 'Maya Chen' },
          {
            value: 'evora',
            label: 'Évora studio',
            children: [
              { value: 'Ana Silva', label: 'Ana Silva' },
              { value: 'Érica Costa', label: 'Érica Costa' },
              { value: 'João Pereira', label: 'João Pereira' },
            ],
          },
          { value: 'Elias Roy', label: 'Elias Roy' },
        ]}
        onAction={setRecipient}
      />
    </div>
  );
}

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
        style={{ '--s2g-action-menu-width': '17rem' }}
        items={[
          {
            value: 'order',
            label: 'Sort by',
            selectedValue: order.value,
            options: [
              ...orders,
              {
                value: 'edited',
                label: 'Last edited',
                disabled: true,
                disabledReason: 'These notes have no edit history.',
              },
            ],
          },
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
  const [hasCopies, setHasCopies] = useState(false);
  const [status, setStatus] = useState('');

  return (
    <div className="bar" style={{ alignItems: 'end' }}>
      <SendCopy />
      <NoteOrder />
      <p>
        View options and Export as show sample key sequences. In More actions, type{' '}
        <strong>ex</strong> for Export as or repeat <strong>e</strong> to cycle through matches. In
        Export as, type <strong>pd</strong> for PDF document.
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
        shortcutLabels={{ keyNames: { Ctrl: 'Control' } }}
        style={{ '--s2g-action-menu-width': '20rem' }}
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
              {
                value: 'clear',
                label: 'Delete all copies',
                variant: 'destructive',
                disabled: !hasCopies,
                disabledReason: 'No copies have been saved.',
              },
            ],
          },
          {
            value: 'reset',
            label: 'Reset settings',
            disabled: !pinned && updates && author && !date && !status,
            disabledReason: 'All settings are already at their defaults.',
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
          if (action === 'copy' || action === 'clear') {
            setHasCopies(action === 'copy');
            setStatus(action === 'copy' ? 'Copy saved (demo)' : 'All copies deleted (demo)');
          }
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
