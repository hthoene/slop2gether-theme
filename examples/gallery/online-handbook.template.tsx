import type { Template } from './gallery';
import { SashHandbook } from './sash-handbook';

export default {
  name: 'Online handbook',
  order: 90,
  fullWidth: true,
  selector:
    'SashHandbook SiteHeader TableOfContents Footnotes Prose Figure DataTable SiteFooter ' +
    'manual guide chapters documentation print sash window repair',
  useWhen:
    'Find a fault on a sash window, follow the repair and look up weights. ' +
    'Read notes in place and print a chapter.',
  icon: 'M12 6q-4-3-9-2v14q5-1 9 2 4-3 9-2V4q-5-1-9 2v14',
  render: () => <SashHandbook embedded />,
} satisfies Template;
