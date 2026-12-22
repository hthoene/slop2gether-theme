import type { Template } from './gallery';
import { NotificationInboxDemo } from './notification-inbox';

export default {
  name: 'Notification inbox',
  order: 330,
  fullWidth: true,
  selector:
    'NotificationInbox notifications unread SearchField Highlight SegmentedControl Avatar Badge ' +
    'Button EmptyState FormField Stack SettingRow Switch ignoreAccents',
  useWhen:
    'Search for “theo cafe” and turn on Ignore accents. Mark matches as read, then unread, and try Undo.',
  icon: 'M5 10a7 7 0 0 1 14 0v4l2 3H3l2-3z M9 20a4 4 0 0 0 6 0',
  render: NotificationInboxDemo,
} satisfies Template;
