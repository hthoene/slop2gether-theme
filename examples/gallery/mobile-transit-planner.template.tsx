import type { Template } from './gallery';
import { MobileTransit } from './mobile-transit';

export default {
  name: 'Mobile transit planner',
  order: 290,
  fullWidth: true,
  selector:
    'MobileTransit smartphone Brinewick bus tram ferry timetable connections transfers stops delays cancellations ' +
    'step-free access stairs accessibility Checkbox TransitMap DepartureBoard JourneyTimeline ' +
    'MobileNavigationStack FormField DateField TimeField SegmentedControl Select Stack IconButton Button Typography',
  useWhen:
    'Find Brinewick trips by departure or arrival and filter for step-free boarding, transfers and exit. ' +
    'Check access on the map or choose a stop for departures, delays and cancellations.',
  icon: 'M5 17V6Q5 3 8 3h8q3 0 3 3v11H5z M5 11h14 M8 14h1 M15 14h1 M8 17l-3 4 M16 17l3 4',
  render: MobileTransit,
} satisfies Template;
