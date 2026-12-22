import type { Template } from './gallery';
import { PosterEditor } from './poster-editor';

export default {
  name: 'Poster editor',
  order: 20,
  fullWidth: true,
  selector:
    'PosterEditor desktop graphics app rulers guides ZoomableCanvas DocumentTabs Toolbar ' +
    'SelectionMarquee SelectionFrame TransformControls FontControls FillStrokeControls ' +
    'ColorSwatches ColorField PropertyInspector ExportSize ' +
    'ObjectAlignment LayerList EditHistory StatusBar rectangle ellipse',
  useWhen:
    'Draw shapes, edit inks and type, arrange layers and export a poster as SVG or scaled PNG.',
  icon: 'M4 3h16v18H4z M7 17l4-7 3 4 2-2 2 5z M8 7h3',
  render: PosterEditor,
} satisfies Template;
