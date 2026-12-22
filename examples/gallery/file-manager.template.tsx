import { FileManager } from './file-manager';
import type { Template } from './gallery';

export default {
  name: 'File manager',
  order: 150,
  fullWidth: true,
  selector:
    'FileManager desktop project archive folders TreeView Toolbar ' +
    'SearchField SegmentedControl ContextMenu Checkbox BatchRename VersionHistory ' +
    'TextDiff CommentThread ImageComments bulk move name conflicts trash restore ' +
    'back forward navigation history filter file type images documents',
  useWhen:
    'Review print details on Kingfisher.svg or compare versions of Reed beds.txt. ' +
    'Shift-click to select a range. Preview batch renames, move files to Trash or restore them. ' +
    'Choose Images, Documents or Folders to search the whole project by type. ' +
    'Search for Kingfisher, select both files and move them to Bindery to resolve a name conflict.',
  icon: 'M2 5h8l2 2h10v13H2z M2 10h20',
  render: FileManager,
} satisfies Template;
