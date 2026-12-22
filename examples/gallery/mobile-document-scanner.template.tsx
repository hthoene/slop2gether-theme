import type { Template } from './gallery';
import { MobileDocumentScanner } from './mobile-document-scanner';

export default {
  name: 'Mobile document scanner',
  order: 230,
  fullWidth: true,
  selector:
    'MobileDocumentScanner smartphone Spindle Cycle Works repair receipt perspective crop ' +
    'portrait landscape rotate download PNG CornerPicker FileInput Button IconButton Notice',
  useWhen:
    'Open a photo on your device or try the workshop receipt. ' +
    'Adjust four corners, turn the straightened page upright and download it as a PNG.',
  icon: 'M8 3H3v5 M16 3h5v5 M21 16v5h-5 M8 21H3v-5 M8 7h8v10H8Z M6 12h12',
  render: MobileDocumentScanner,
} satisfies Template;
