import { useState } from 'react';
import { ActionMenu } from '@slop2gether/react/action-menu';

export function ActionMenuDemo() {
  const [pinned, setPinned] = useState(false);
  const [muted, setMuted] = useState(false);

  return (
    <div className="bar" style={{ alignItems: 'end' }}>
      <div style={{ flexBasis: '11em' }}>
        <strong>Studio notes</strong>
        <p role="status">
          {pinned ? 'Pinned' : 'Unpinned'} · {muted ? 'Muted' : 'Updates on'}
        </p>
      </div>
      <ActionMenu
        label="More actions"
        items={[
          { value: 'pin', label: pinned ? 'Unpin from top' : 'Pin to top' },
          { value: 'mute', label: muted ? 'Unmute updates' : 'Mute updates' },
          { value: 'reset', label: 'Reset settings', disabled: !pinned && !muted },
        ]}
        onAction={(action) => {
          if (action === 'pin') setPinned(!pinned);
          if (action === 'mute') setMuted(!muted);
          if (action === 'reset') {
            setPinned(false);
            setMuted(false);
          }
        }}
      />
    </div>
  );
}
