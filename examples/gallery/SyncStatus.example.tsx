import { useEffect, useState } from 'react';
import { Button, Stack, SyncStatus, type SyncState } from '@slop2gether/react';
import type { Example } from './gallery';

const next: Partial<Record<SyncState, SyncState>> = { sending: 'synced' };

function MothTraps() {
  const [trap, setTrap] = useState<SyncState>('failed');
  useEffect(() => {
    const following = next[trap];
    if (!following) return;
    const timer = setTimeout(() => setTrap(following), 1600);
    return () => clearTimeout(timer);
  }, [trap]);

  return (
    <Stack>
      <Stack gap="small">
        <div>
          <strong>Moth trap, north hedge</strong>
          <br />
          <SyncStatus announce state={trap} detail={trap === 'failed' ? 'no reply' : undefined} />
        </div>
        <div>
          <strong>Moth trap, pond</strong>
          <br />
          <SyncStatus state="local" detail="changed 21:40" />
        </div>
        <div>
          <strong>Moth trap, lane</strong>
          <br />
          <SyncStatus state="conflict" />
        </div>
      </Stack>
      <Button
        aria-disabled={trap === 'sending'}
        onClick={() => trap !== 'sending' && setTrap(trap === 'failed' ? 'sending' : 'failed')}
      >
        {trap === 'synced' ? 'Fail again' : 'Try again'}
      </Button>
    </Stack>
  );
}

export default {
  group: 'Feedback',
  icon: 'M6 2h12v20H6z M12 16V8 M9 11l3-3 3 3',
  render: MothTraps,
} satisfies Example;
