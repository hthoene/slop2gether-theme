import type { Template } from './gallery';
import { resetSketchbook } from './burl-storage';
import { MobileSketchbook } from './mobile-sketchbook';

export default {
  name: 'Mobile sketchbook',
  order: 246,
  fullWidth: true,
  selector:
    'MobileSketchbook smartphone tablet freehand drawing sketch notes stylus pen layers undo ' +
    'DrawingSurface DrawingTools ZoomableCanvas LayerList ReorderableList ActionMenu photo markup',
  useWhen:
    'Keep a sketchbook on a phone or tablet. Continue a drawing with a finger or pen, trace over ' +
    'a photo, sort the pages and save them as PNG or SVG.',
  icon: 'M5 3h12a2 2 0 0 1 2 2v16H7a2 2 0 0 1-2-2z M8 3v18 M11 14c1-5 3-5 3-2s1 3 2 0',
  render: MobileSketchbook,
  onReset: resetSketchbook,
} satisfies Template;
