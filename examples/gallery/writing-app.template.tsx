import type { Template } from './gallery';
import { WritingApp } from './writing-app';

export default {
  name: 'Writing app',
  order: 30,
  fullWidth: true,
  selector:
    'WritingApp RichTextEditor FindReplace ReorderableList SidebarItem ActionMenu StatusBar Toast ' +
    'MobileAppBar Textarea book chapters manuscript word processor long text outline word count',
  useWhen:
    'Write a book chapter by chapter. Drag chapters into order or press Alt+↑ and Alt+↓ on a name. ' +
    'Find and replace across the whole book with Ctrl+F or Command+F. ' +
    'Changes stay until you reset the example or reload the page.',
  icon: 'M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4z M20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z',
  render: WritingApp,
} satisfies Template;
