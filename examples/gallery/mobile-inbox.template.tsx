import type { Template } from './gallery';
import { MobileInbox } from './mobile-inbox';

export default {
  name: 'Mobile inbox',
  order: 250,
  selector:
    'MobileInbox smartphone mail archive compose drafts sent RecipientField TextField ' +
    'MobileNavigationStack MobileSearch SwipeRow ' +
    'Checkbox SelectionActions SegmentedControl Button FormField Textarea Stack Typography',
  useWhen:
    'Write a new email or reply, reopen it in Drafts and send it locally. ' +
    'Swipe for one message or select several to archive or restore together.',
  icon: 'M6 2h12v20H6z M3 7h18v10H3z M3 7l9 6 9-6',
  render: MobileInbox,
} satisfies Template;
