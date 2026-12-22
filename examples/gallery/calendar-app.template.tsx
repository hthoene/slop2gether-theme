import { CalendarApp } from './calendar-app';
import type { Template } from './gallery';

export default {
  name: 'Calendar app',
  order: 190,
  fullWidth: true,
  selector:
    'Jetty Radio desktop smartphone appointments schedule Calendar DayView WeekView MonthView ResourceView ' +
    'SegmentedControl DateField TimeRangeField WeeklyRepeat Dialog',
  useWhen:
    'Book a studio once or weekly, check room conflicts and move individual sessions. ' +
    'Choose Rooms to compare openings and book a free time directly.',
  icon: 'M3 5h18v16H3z M3 9h18 M7 3v4 M17 3v4 M7 13h4v4H7z M14 13h3 M14 17h3',
  render: CalendarApp,
} satisfies Template;
