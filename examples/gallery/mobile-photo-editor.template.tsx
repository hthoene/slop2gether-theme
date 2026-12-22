import type { Template } from './gallery';
import { MobilePhotoEditor } from './mobile-photo-editor';

export default {
  name: 'Mobile photo editor',
  order: 370,
  fullWidth: true,
  selector:
    'MobilePhotoEditor PhotoCrop PhotoAdjustments ImageComparison MobileAppBar FileInput ' +
    'photo library favorites filmstrip histogram smartphone local',
  useWhen: 'Open a photo from your device, crop and adjust it, compare and save a PNG copy.',
  icon: 'M6 2h12v20H6z M6 16l4-5 3 3 2-2 3 4 M10 19h4 M13 7a1 1 0 1 0 2 0 1 1 0 1 0-2 0',
  render: MobilePhotoEditor,
} satisfies Template;
