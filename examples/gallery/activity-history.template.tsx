import { ActivityHistoryDemo } from './activity-history';
import type { Template } from './gallery';

export default {
  name: 'Activity history',
  order: 180,
  selector:
    'ActivityHistory ActivityTimeline Highlight SearchField DateRangeField ActiveFilters EmptyState ' +
    'Switch ignoreAccents Select time zone',
  useWhen:
    'Choose 6 Mar and switch between UTC, Berlin and New York to see which events fall on that day.',
  icon: 'M3 11a9 9 0 1 1 2 7 M3 5v6h6 M12 7v5l4 2',
  render: ActivityHistoryDemo,
} satisfies Template;
