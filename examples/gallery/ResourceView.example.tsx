import { CalendarApp } from './calendar-app';
import type { Example } from './gallery';

export default {
  group: 'Data',
  render: () => <CalendarApp initialView="Rooms" />,
  fullWidth: true,
  icon: 'M3 4h18v16H3z M12 4v16 M3 9h18 M6 12h3 M15 16h3',
} satisfies Example;
