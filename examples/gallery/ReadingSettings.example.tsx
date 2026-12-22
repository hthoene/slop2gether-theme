import type { Example } from './gallery';
import { MobileReader } from './mobile-reader';

export default {
  group: 'Fields',
  render: () => <MobileReader settingsOpen />,
  icon: 'M2 5h20M2 12h20M2 19h20M8 3v4M16 10v4M6 17v4',
} satisfies Example;
