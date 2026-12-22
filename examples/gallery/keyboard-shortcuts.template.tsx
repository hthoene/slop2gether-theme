import type { Template } from './gallery';
import { KeyboardShortcutsDemo } from './keyboard-shortcuts';

export default {
  name: 'Keyboard shortcuts',
  order: 430,
  selector: 'KeyboardShortcuts Dialog SearchField KeyboardShortcut Stack EmptyState hotkeys',
  useWhen:
    'Search by group, action, or key. Try “Navigation”, “Editing line ↑”, or “Ctrl+K Ctrl+C”.',
  icon: 'M2 5h20v14H2z M6 9h.1 M10 9h.1 M14 9h.1 M18 9h.1 M6 12h.1 M10 12h.1 M14 12h.1 M18 12h.1 M8 15h8',
  render: KeyboardShortcutsDemo,
} satisfies Template;
