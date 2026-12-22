import type { Template } from './gallery';
import { MobileBillSplitter } from './mobile-bill-splitter';

export default {
  name: 'Mobile bill splitter',
  order: 220,
  fullWidth: true,
  selector:
    'MobileBillSplitter smartphone Table Tally calculator restaurant check tip percentage cents ' +
    'NumericKeypad SegmentedControl Button IconButton Stack',
  useWhen:
    'Select the bill or tip and type or tap a new value. Adjust the party size to see who ' +
    'covers each extra cent. No payments are made.',
  icon: 'M5 3h14v18l-3-2-4 2-4-2-3 2z M8 8h8M8 12h3M14 12h2M8 16h8',
  render: MobileBillSplitter,
} satisfies Template;
