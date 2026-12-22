import type { Template } from './gallery';
import { InterruptedSaveDemo } from './interrupted-save';

export default {
  name: 'Interrupted save',
  order: 390,
  selector:
    'DraftForm FormField TextField Textarea Button Notice Stack offline connection error retry',
  useWhen:
    'Save with a blank field to see its error. The first valid save simulates a lost connection. Try again.',
  icon: 'M3 3l18 18 M6 6a7 7 0 0 0-1 5 4 4 0 0 0 1 8h10 M10 4a7 7 0 0 1 8 6 5 5 0 0 1 3 8',
  render: InterruptedSaveDemo,
} satisfies Template;
