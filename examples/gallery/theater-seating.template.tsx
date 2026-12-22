import type { Template } from './gallery';
import { Theater } from './theater';

export default {
  name: 'Theater seating',
  order: 320,
  fullWidth: true,
  selector:
    'Theater theatre tickets stage Lantern Yard showtimes dates performances groups adjacent seats ' +
    'SeatMap Stack Typography SegmentedControl Checkbox DataTable ResponsiveGrid Button',
  useWhen:
    'Compare prices for groups seated together, including wheelchair spaces and companion seats.',
  icon: 'M3 3h18v18H3z M10 3Q10 10 5 14L8 21 M14 3Q14 10 19 14L16 21',
  render: Theater,
} satisfies Template;
