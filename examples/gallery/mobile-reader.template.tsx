import type { Template } from './gallery';
import { MobileReader } from './mobile-reader';
import { resetReading } from './reading-position';

export default {
  name: 'Mobile reader',
  order: 270,
  fullWidth: true,
  selector:
    'MobileReader smartphone ebook The Bell Below book chapters bookmarks table of contents typography ' +
    'ReadingSettings text size line spacing width Button IconButton Dialog',
  useWhen:
    'Read The Bell Below. Save passages with the ribbon and find them in the contents. ' +
    'This browser remembers your bookmarks, reading position and Aa settings.',
  onReset: resetReading,
  icon: 'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
  render: MobileReader,
} satisfies Template;
