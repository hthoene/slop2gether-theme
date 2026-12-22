import type { Template } from './gallery';
import { PresentationEditor } from './presentation-editor';

export default {
  name: 'Presentation editor',
  order: 10,
  fullWidth: true,
  selector:
    'PresentationEditor SlideNavigator LayoutPicker Button IconButton Dialog FormField Textarea ' +
    'FocalPointPicker Notice TextField PageRangeField PrintPreview SegmentedControl replace photo crop ' +
    'thumbnails slide show rehearsal timer handouts',
  useWhen:
    'Compare layouts and edit text on the slide. Replace a photo from your device and ' +
    'choose the detail to keep in view. Add or duplicate after the selection. ' +
    'Move slides with buttons or drag thumbnails. Rehearse with speaker notes, a preview ' +
    'of the next slide and a timer. Print all, current or custom slides as handouts without notes. ' +
    'Present from the current slide. Use arrows to navigate and Escape to exit.',
  icon: 'M3 4h18v13H3z M12 17v4 M8 21h8 M10 8v5l5-2.5Z',
  render: PresentationEditor,
} satisfies Template;
