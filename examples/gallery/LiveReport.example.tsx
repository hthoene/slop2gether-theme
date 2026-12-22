import { useState } from 'react';
import { Button, LiveReport, Stack } from '@slop2gether/react';
import type { Example } from './gallery';

/** Newest first. The last three are there from the start. */
const log = [
  {
    time: '17.06',
    heading: 'The gates close behind it',
    text: 'The transformer is at Crake Hill, six minutes later than planned.',
  },
  { time: '16.24', text: 'Halfway up the hill. Someone in the lay-by is selling tea.' },
  {
    time: '15.35',
    heading: 'Out of the town, into the hill',
    text: 'The rear tractor has begun to push. The slope is one in fourteen.',
  },
  { time: '14.50', text: 'Buses 4 and 9 are running through the centre again.' },
  {
    time: '14.18',
    heading: 'Through the bend with nine centimetres to spare',
    text: 'It took 48 minutes to turn 90 degrees past the chemist’s awning.',
  },
];

const start = log.length - 3;

function LiveReportDemo() {
  const [hidden, setHidden] = useState(start);
  return (
    <Stack gap="large">
      <Button disabled={!hidden} onClick={() => setHidden(hidden - 1)}>
        {hidden ? 'Send the next entry' : 'All entries sent'}
      </Button>
      <LiveReport
        aria-label="Transformer report"
        headingAs="h3"
        style={{ '--s2g-live-report-background': 'var(--s2g-surface)' }}
        summary={
          <p>
            {hidden
              ? 'The load has left the town and is climbing Crake Hill.'
              : 'The load reached Crake Hill at 17.06. The road opens again at 18.00.'}
          </p>
        }
        entries={log.slice(hidden).map(({ time, heading, text }) => ({
          id: time,
          timeLabel: time,
          dateTime: `2027-06-08T${time.replace('.', ':')}+01:00`,
          heading,
          content: <p>{text}</p>,
        }))}
      />
    </Stack>
  );
}

export default {
  group: 'Data',
  render: LiveReportDemo,
  icon: 'M3 5h4 M10 5h11 M3 12h4 M10 12h8 M3 19h4 M10 19h11',
} satisfies Example;
