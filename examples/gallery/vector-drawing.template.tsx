import type { Template } from './gallery';
import { VaneEditor } from './vane-editor';

export default {
  name: 'Vector drawing app',
  order: 22,
  fullWidth: true,
  selector:
    'VaneEditor PathEditor PathPointControls ZoomableCanvas SelectionFrame TransformControls ' +
    'ObjectAlignment LayerList FillStrokeControls EditHistory MenuBar Toolbar ContextMenu ' +
    'DockablePanels vector illustration pen tool bezier curve anchor point SVG boolean unite subtract',
  useWhen:
    'Draw a sheet metal weathervane with the pen, bend its curves point by point, unite or cut ' +
    'parts and export the outline as SVG for the cutter.',
  icon: 'M4 20C6 9 13 5 20 6 M2 18h4v4H2z M18 4h4v4h-4z M7 6l5-4 5 4 M10 1h4v3h-4z',
  render: VaneEditor,
} satisfies Template;
