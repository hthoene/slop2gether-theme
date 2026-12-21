import { useState } from 'react';
import { ActivityTimeline, Select, SettingRow, Switch } from '@slop2gether/react';
import type { Example } from './gallery';

const history = [
  {
    id: 'reply',
    dateTime: '2026-03-05T23:45:00Z',
    event: 'Reply address changed',
    details: 'Replies now go to studio-updates@newsletters.example.com.',
  },
  {
    id: 'review',
    dateTime: '2026-03-06T00:00:00Z',
    event: 'Final draft approved for publication',
  },
  {
    id: 'sent',
    dateTime: '2026-03-06T06:30:00Z',
    event: 'Studio notes sent',
    details: 'Delivered to 1,284 subscribers.',
  },
];

function ActivityTimelineDemo() {
  const [highlightNew, setHighlightNew] = useState(true);
  const [newestFirst, setNewestFirst] = useState(true);
  const [groupByDay, setGroupByDay] = useState(true);
  const [timeZone, setTimeZone] = useState('UTC');
  const format = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
  const items = history.map((item) => ({
    ...item,
    isNew: highlightNew && item.id === 'sent',
    time: format.format(new Date(item.dateTime)),
  }));

  return (
    <div className="field-demo">
      <SettingRow label="Time zone">
        <Select value={timeZone} onChange={(event) => setTimeZone(event.currentTarget.value)}>
          <option value="UTC">UTC</option>
          <option value="America/New_York">New York</option>
          <option value="Europe/Berlin">Berlin</option>
        </Select>
      </SettingRow>
      <SettingRow label="Group by day">
        <Switch
          checked={groupByDay}
          onChange={(event) => setGroupByDay(event.currentTarget.checked)}
        />
      </SettingRow>
      <SettingRow label="Newest first">
        <Switch
          checked={newestFirst}
          onChange={(event) => setNewestFirst(event.currentTarget.checked)}
        />
      </SettingRow>
      <SettingRow label="Highlight new activity">
        <Switch
          checked={highlightNew}
          onChange={(event) => setHighlightNew(event.currentTarget.checked)}
        />
      </SettingRow>
      <ActivityTimeline
        aria-label="Studio notes activity"
        groupByDay={groupByDay}
        locale="en-GB"
        timeZone={timeZone}
        items={newestFirst ? items.reverse() : items}
      />
    </div>
  );
}

export default {
  group: 'Data',
  render: ActivityTimelineDemo,
  icon: 'M6 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4v12a2 2 0 1 0 0 4 2 2 0 0 0 0-4 M12 4h9 M12 20h9 M12 9h6',
} satisfies Example;
