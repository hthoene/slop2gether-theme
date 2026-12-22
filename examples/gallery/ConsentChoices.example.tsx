import type { Example } from './gallery';
import { HeronFerry } from './heron-ferry';

export default {
  fullWidth: true,
  group: 'Feedback',
  render: () => <HeronFerry embedded />,
  icon: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z M8 12l3 3 5-6',
} satisfies Example;
