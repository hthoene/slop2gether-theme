import type { Template } from './gallery';
import { PageNotFoundDemo } from './page-not-found';

export default {
  name: 'Page not found',
  order: 420,
  selector: 'PageNotFound EmptyState Button 404 error missing page broken link',
  useWhen: 'Help visitors find their way back when a link leads to a missing page.',
  icon: 'M5 3h9l5 5v13H5z M14 3v5h5 M10 12l4 4 M14 12l-4 4',
  render: PageNotFoundDemo,
} satisfies Template;
