import { EventWebsite } from './event-website';
import type { Template } from './gallery';

export default {
  name: 'Event website',
  order: 110,
  fullWidth: true,
  selector:
    'EventWebsite SiteHeader EventSchedule PersonProfile SiteFooter contributors schedule directions',
  useWhen:
    'Plan a visit to a fictional canal print day. Find the programme, hosts and walking route.',
  icon: 'M3 5h18v16H3z M7 3v4 M17 3v4 M3 10h18 M7 14h3 M7 17h3 M13 14h4 M13 17h4',
  render: () => <EventWebsite embedded />,
} satisfies Template;
