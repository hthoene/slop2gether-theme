import type { Example } from './gallery';
import { ProofComments } from './proof-comments';

export default {
  group: 'Data',
  render: () => <ProofComments proof="light" />,
  fullWidth: true,
  icon: 'M3 5h10M21 13v7H3V5 M3 17l5-5 5 5 M21 7a4 4 0 1 0-8 0v4h4a4 4 0 0 0 4-4Z',
} satisfies Example;
