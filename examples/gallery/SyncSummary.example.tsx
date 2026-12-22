import { useEffect, useState } from 'react';
import { Button, Stack, Switch, SyncSummary } from '@slop2gether/react';
import type { Example } from './gallery';

function RiverReadings() {
  const [online, setOnline] = useState(false);
  const [waiting, setWaiting] = useState(3);
  const [done, setDone] = useState(0);
  const sending = online && waiting > 0;

  useEffect(() => {
    if (!sending) return setDone(0);
    const timer = setTimeout(() => {
      setWaiting(waiting - 1);
      setDone((count) => count + 1);
    }, 1200);
    return () => clearTimeout(timer);
  }, [sending, waiting]);

  return (
    <Stack>
      <SyncSummary
        online={online}
        local={waiting}
        sending={sending ? { done, total: done + waiting } : undefined}
        detail="River readings are up to date"
        action={<Button onClick={() => setWaiting(waiting + 1)}>Add reading</Button>}
      />
      <label className="s2g-choice">
        <Switch checked={online} onChange={({ target }) => setOnline(target.checked)} />
        Connected
      </label>
    </Stack>
  );
}

export default {
  group: 'Feedback',
  icon: 'M3 3l18 18 M12 20h0 M8 16a6 6 0 0 1 6-1 M4 12a11 11 0 0 1 5-3 M13 8a11 11 0 0 1 7 4',
  render: RiverReadings,
} satisfies Example;
