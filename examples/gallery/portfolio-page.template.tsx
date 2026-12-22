import type { Template } from './gallery';
import { PortfolioPage } from './portfolio-page';

export default {
  name: 'Portfolio page',
  order: 130,
  fullWidth: true,
  selector:
    'PortfolioPage PortfolioSection StorySection SiteHeader SiteFooter website artist textile work',
  useWhen: 'Compare three wall quilts, see how Night Bus was made and email the artist.',
  icon: 'M3 4h18v16H3z M3 8h18 M7 8v7 M11 8v7 M3 15h18 M6 18h6',
  render: PortfolioPage,
} satisfies Template;
