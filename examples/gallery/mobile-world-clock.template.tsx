import type { Template } from './gallery';
import { MobileWorldClock } from './mobile-world-clock';

export default {
  name: 'Mobile world clock',
  order: 310,
  fullWidth: true,
  selector:
    'MobileWorldClock smartphone Nightjar Radio meeting time zones daylight saving ' +
    'WorldClock FormField Select DateField TimeField NumberField SegmentedControl',
  useWhen:
    'Set a soundcheck start and duration in UTC or a studio’s local time. ' +
    'Compare start and end times, date changes and UTC offsets across five studios.',
  icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18 M12 7v5l4 2',
  render: MobileWorldClock,
} satisfies Template;
