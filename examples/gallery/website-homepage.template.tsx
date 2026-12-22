import type { Template } from './gallery';
import { WebsiteHomepage } from './website-homepage';

export default {
  name: 'Website homepage',
  order: 60,
  fullWidth: true,
  selector: 'WebsiteHomepage SiteHeader Hero Section SiteFooter landing page print studio workshop',
  useWhen: 'Separate the inks in a linocut, find the workshop and download a calendar reminder.',
  icon: 'M3 4h18v16H3z M3 9h18 M6 13h4 M6 16h3 M13 16l2-3 3 3z',
  render: WebsiteHomepage,
} satisfies Template;
