import { resetHandover } from './bass-storage';
import type { Template } from './gallery';
import { MobileHandover } from './mobile-handover';

export default {
  name: 'Mobile instrument handover',
  order: 240,
  fullWidth: true,
  selector:
    'MobileHandover smartphone Tollgate Low Strings double bass loan checklist condition photo ' +
    'signature print record SignatureField ImageComments MobileNavigationStack Checkbox',
  useWhen:
    'Check a borrowed double bass against its last record, mark a difference with a photo, ' +
    'sign together and download the record.',
  icon: 'M6 2h12v20H6z M9 7l1.5 1.5L13 6 M9 13h6 M9 18c2 0 2-3 3-3s0 3 1 3 1-1 2-1',
  render: MobileHandover,
  onReset: resetHandover,
} satisfies Template;
