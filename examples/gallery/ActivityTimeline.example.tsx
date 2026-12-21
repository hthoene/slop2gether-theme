import { useState } from 'react';
import { ActivityTimeline, Switch } from '@slop2gether/react';
import type { Example } from './gallery';

const history = [
  {
    id: 'reply',
    dateTime: '2026-03-05T16:30:00Z',
    time: '5 Mar, 16:30 UTC',
    event: 'Reply address changed',
    details: 'Replies now go to studio-updates@newsletters.example.com.',
  },
  {
    id: 'review',
    dateTime: '2026-03-06T08:15:00Z',
    time: '6 Mar, 08:15 UTC',
    event: 'Final draft approved for publication',
  },
  {
    id: 'sent',
    dateTime: '2026-03-06T09:00:00Z',
    time: '6 Mar, 09:00 UTC',
    event: 'Studio notes sent',
    details: 'Delivered to 1,284 subscribers.',
  },
];

function ActivityTimelineDemo() {
  const [newestFirst, setNewestFirst] = useState(true);

  return (
    <div className="field-demo">
      <label className="row">
        Newest first
        <Switch
          checked={newestFirst}
          onChange={(event) => setNewestFirst(event.currentTarget.checked)}
        />
      </label>
      <ActivityTimeline
        aria-label="Studio notes activity"
        items={newestFirst ? [...history].reverse() : history}
      />
    </div>
  );
}

export default {
  group: 'Data',
  render: ActivityTimelineDemo,
  icon: 'M6 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4v12a2 2 0 1 0 0 4 2 2 0 0 0 0-4 M12 4h9 M12 20h9 M12 9h6',
} satisfies Example;
