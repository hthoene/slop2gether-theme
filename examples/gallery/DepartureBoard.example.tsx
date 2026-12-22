import type { Example } from './gallery';
import { MobileTransit } from './mobile-transit';

export default {
  group: 'Data',
  render: () => <MobileTransit boardOnly />,
  icon: 'M3 4h18v16H3z M3 9h18 M8 9v11 M3 14h18 M12 4v5',
} satisfies Example;
