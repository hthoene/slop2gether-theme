import { useState } from 'react';
import { Button, Tooltip } from '@slop2gether/react';
import type { Example } from './gallery';

function TooltipDemo() {
  const [pinned, setPinned] = useState(false);
  const [muted, setMuted] = useState(false);
  return (
    <div className="row">
      <Tooltip
        hint={pinned ? 'Return this note to date order.' : 'Keep this note at the top of the list.'}
      >
        <Button
          aria-pressed={pinned}
          variant={pinned ? 'primary' : 'secondary'}
          onClick={() => setPinned(!pinned)}
        >
          Pin note
        </Button>
      </Tooltip>
      <Tooltip
        hint={muted ? 'Get alerts for new replies.' : 'Stop alerts for replies to this note.'}
      >
        <Button
          aria-pressed={muted}
          variant={muted ? 'primary' : 'secondary'}
          onClick={() => setMuted(!muted)}
        >
          Mute
        </Button>
      </Tooltip>
    </div>
  );
}

export default {
  group: 'Feedback',
  render: TooltipDemo,
  icon: 'M3 4h18v12h-6l-3 4-3-4H3z M12 8v.1 M12 11v2',
} satisfies Example;
