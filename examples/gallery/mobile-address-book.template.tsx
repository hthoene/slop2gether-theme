import type { Template } from './gallery';
import { MobileAddressBook } from './mobile-address-book';

export default {
  name: 'Mobile address book',
  order: 210,
  fullWidth: true,
  selector:
    'MobileAddressBook smartphone Orchard Theatre theater crew contacts directory extensions ' +
    'AlphabeticalIndex MobileSearch MobileNavigationStack',
  useWhen:
    'Find the stage manager by role or jump to a surname. ' +
    'New contacts, edits and drafts stay here until reset or reload.',
  icon: 'M6 3h14v18H6z M3 7h5 M3 12h5 M3 17h5 M16 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M9 18a4 4 0 0 1 8 0',
  render: MobileAddressBook,
} satisfies Template;
