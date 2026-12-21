import { useState } from 'react';
import { ActionMenu } from '@slop2gether/react/action-menu';

const formats = [
  { value: 'pdf', label: 'PDF document' },
  { value: 'md', label: 'Markdown' },
  { value: 'txt', label: 'Plain text' },
];

export function ActionMenuDemo() {
  const [pinned, setPinned] = useState(false);
  const [muted, setMuted] = useState(false);
  const [format, setFormat] = useState('');

  return (
    <div className="bar" style={{ alignItems: 'end' }}>
      <div style={{ flexBasis: '11em' }}>
        <strong>Studio notes</strong>
        <p role="status">
          {pinned ? 'Pinned' : 'Unpinned'} · {muted ? 'Muted' : 'Updates on'}
          <br />
          {format ? `Export as ${format}` : 'No export selected'}
        </p>
      </div>
      <ActionMenu
        label="More actions"
        items={[
          { value: 'pin', label: pinned ? 'Unpin from top' : 'Pin to top' },
          { value: 'mute', label: muted ? 'Unmute updates' : 'Mute updates' },
          { value: 'export', label: 'Export as', children: formats },
          { value: 'reset', label: 'Reset settings', disabled: !pinned && !muted && !format },
        ]}
        onAction={(action) => {
          const selected = formats.find(({ value }) => value === action);
          if (selected) setFormat(selected.label);
          if (action === 'pin') setPinned(!pinned);
          if (action === 'mute') setMuted(!muted);
          if (action === 'reset') {
            setPinned(false);
            setMuted(false);
            setFormat('');
          }
        }}
      />
    </div>
  );
}
