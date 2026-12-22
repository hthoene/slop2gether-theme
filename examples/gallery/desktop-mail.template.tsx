import { DesktopMail } from './desktop-mail';
import type { Template } from './gallery';

export default {
  name: 'Desktop mail',
  order: 35,
  fullWidth: true,
  selector:
    'DesktopMail email client inbox folders conversations reading pane three columns drafts ' +
    'ResizablePanels SidebarItem ContextMenu SelectionActions ActiveFilters SearchField Toolbar ' +
    'RichTextEditor RecipientField UploadList AttachmentPreview StatusBar Toast keyboard shortcuts',
  useWhen:
    'Prepare the opening of a mountain hut by mail. Read with ↑ and ↓, select several with ' +
    'Shift+click and archive, move or delete them in one step. Search all folders for “rotation”, ' +
    'then reply, switch to another message and come back to your draft. Press ? for all shortcuts.',
  icon: 'M2 4h20v16H2z M8 4v16 M8 9h14 M12 13h6 M12 16h4',
  render: DesktopMail,
} satisfies Template;
