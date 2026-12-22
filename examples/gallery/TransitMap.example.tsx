import type { Example } from './gallery';
import { MobileTransit } from './mobile-transit';

export default {
  group: 'Data',
  render: () => <MobileTransit showMap />,
  icon: 'M6 3v7l6 6v5M18 3v7l-6 6M3 3h6m6 0h6M9 21h6M3 10h6m6 0h6',
} satisfies Example;
