import type { Template } from './gallery';
import { PhotoSeriesEditor } from './photo-series-editor';

export default {
  name: 'Photo series editor',
  order: 25,
  fullWidth: true,
  selector:
    'PhotoSeriesEditor ThumbnailGrid LinkedImages Rating Histogram EditHistory PhotoCrop ' +
    'ImageComparison BatchRename MenuBar StatusBar culling raw develop lightroom batch export ZIP',
  useWhen:
    'Sort a photo series with P, X and 0 to 5, compare similar frames at the same zoom, develop one ' +
    'photo, apply its settings to others and export the picks. Open your own photos on this device.',
  icon: 'M2 4h9v7H2z M13 4h9v7h-9z M2 13h9v7H2z M13 13h9v7h-9z M15.5 16.5l1.5 1.5 3-3',
  render: PhotoSeriesEditor,
} satisfies Template;
