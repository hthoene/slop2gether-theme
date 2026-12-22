import { CodeWorkspace } from './code-workspace';
import type { Template } from './gallery';
import { clearTreadle } from './use-treadle-project';

export default {
  name: 'Code workspace',
  order: 32,
  fullWidth: true,
  selector:
    'CodeWorkspace CodeEditor TreeView DocumentTabs ResizablePanels MenuBar CommandPalette ' +
    'StatusBar ContextMenu IDE development environment programming live preview sandbox console ' +
    'project search problems',
  useWhen:
    'Program the pattern of a tea towel and see the cloth beside the code. In towel.js, change ' +
    '“goose-eye” to “herringbone”, or swap a yarn in the stripes. Mistakes appear at their line. ' +
    'Your version stays in this browser until you restore the original project.',
  icon: 'M3 4h18v16H3z M8 4v16 M14 9l3 3-3 3 M8 8H5',
  render: CodeWorkspace,
  onReset: clearTreadle,
} satisfies Template;
