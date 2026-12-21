import { EventSchedule } from '@slop2gether/react';
import type { Example } from './gallery';

const days = [
  {
    date: '2027-06-12',
    label: 'Saturday, 12 June 2027',
    events: [
      {
        id: 'frames',
        start: '10:00',
        end: '10:45',
        venue: 'Frame shed',
        title: 'Steam-bending an oak rib',
        details: 'Follow the shipwrights from the steam box to the hull.',
      },
      {
        id: 'lock',
        start: '10:00',
        end: '10:30',
        venue: 'South lock',
        title: 'Inside the lock keeper’s cabin',
        details: 'Join the keeper as the first boats pass through.',
      },
      {
        id: 'launch',
        start: '14:15',
        venue: 'Quay wall',
        title: 'Launch of the pilot cutter Linnet',
        details: 'The slipway closes at 14:00. Arrive early for a view of the bow.',
      },
    ],
  },
  {
    date: '2027-06-13',
    label: 'Sunday, 13 June 2027',
    events: [
      {
        id: 'rope',
        start: '09:30',
        end: '10:30',
        venue: 'Rigging loft',
        title: 'Splice a mooring line',
        details: 'Pick up a length of three-strand rope at the door.',
      },
      {
        id: 'skiff',
        start: '11:00',
        end: '13:00',
        venue: 'North pontoon',
        title: 'Row a harbour skiff',
        details: 'Crews leave every 20 minutes. Lifejackets provided.',
      },
    ],
  },
];

function EventScheduleDemo() {
  return (
    <EventSchedule
      heading="East Quay boatyard open weekend"
      headingAs="h3"
      intro="Free entry through Gate 3 on Rope Walk, Bristol. All times are local (BST)."
      style={{
        '--s2g-section-max-width': '52rem',
        '--s2g-section-padding': 'var(--s2g-space-3) 0',
      }}
      days={days}
    />
  );
}

export default {
  fullWidth: true,
  group: 'Layout',
  render: EventScheduleDemo,
  icon: 'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M8 14h2m3 0h3m-8 3h2m3 0h3',
} satisfies Example;
