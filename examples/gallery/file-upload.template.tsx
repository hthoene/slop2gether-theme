import { FileUpload } from './file-upload';
import type { Template } from './gallery';

export default {
  name: 'File upload',
  order: 160,
  selector:
    'FileUpload FileInput FormField UploadList Stack attachments drop zone progress cancel retry',
  useWhen: 'Pause, resume or cancel uploads in bulk. Retry a file or remove a finished entry.',
  icon: 'M12 16V3m-6 6 6-6 6 6M4 15v5h16v-5',
  render: FileUpload,
} satisfies Template;
