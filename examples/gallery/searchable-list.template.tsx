import type { Template } from './gallery';
import { SearchableListDemo } from './searchable-list';

export default {
  name: 'Searchable list',
  order: 170,
  selector:
    'SearchableList SearchField Select Highlight Switch Avatar Skeleton EmptyState Notice' +
    ' loading retry ignoreAccents role filter',
  useWhen:
    'Try “cafe theo” and turn on Ignore accents to match Café manager and Théo Davis in either order.',
  icon: 'M3 5h18M3 12h6M3 19h6M12 14a4 4 0 1 0 8 0 4 4 0 1 0-8 0M19 17l3 3',
  render: SearchableListDemo,
} satisfies Template;
