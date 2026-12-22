import { JourneyTimeline } from '@slop2gether/react';
import { connections, stops } from './brinewick';
import type { Example } from './gallery';

const journey = connections(0, stops.length - 1)[0];

function JourneyDemo() {
  return (
    <JourneyTimeline
      aria-label="West Dunes to Seal Point"
      legs={journey.legs}
      style={{
        maxInlineSize: '26rem',
        marginInline: 'auto',
        '--s2g-journey-time-width': '12ch',
        fontSize: 'var(--s2g-font-size-sm)',
      }}
    />
  );
}

export default {
  group: 'Data',
  render: JourneyDemo,
  icon: 'M6 3a3 3 0 1 1 0 6 3 3 0 1 1 0-6 M6 9v6 M6 15a3 3 0 1 1 0 6 3 3 0 1 1 0-6 M12 6h9 M12 18h6',
} satisfies Example;
