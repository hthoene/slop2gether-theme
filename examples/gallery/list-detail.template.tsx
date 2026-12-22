import type { Template } from './gallery';
import { ListDetailDemo } from './list-detail';

export default {
  name: 'List and detail',
  order: 340,
  fullWidth: true,
  selector:
    'ListDetail SearchField Highlight Switch Button Card Badge DescriptionList workshops ignoreAccents',
  useWhen:
    'Try “macrame cafe ines” and turn on Ignore accents. At 320 px, open a workshop and go back.',
  icon: 'M3 4h18v16H3z M11 4v16 M6 8h2 M6 12h2 M6 16h2 M14 8h4 M14 12h3',
  render: ListDetailDemo,
} satisfies Template;
