import type { Template } from './gallery';
import { TallyWebsite } from './tally-website';

export default {
  name: 'Newspaper website',
  order: 78,
  fullWidth: true,
  selector:
    'TallyWebsite FrontPage StoryTeaser LiveReport CorrectionNote SiteHeader ArticleHeader MagazineIndex ' +
    'Prose Figure Quotation RelatedReading PreviousNext PersonProfile FacetLinks BarChart LineChart ' +
    'news journalism editorial live blog ticker archive author section homepage article print',
  useWhen:
    'Read a local paper from its front page. Open the transformer report and wait a moment for new entries, ' +
    'see what a correction changed, or look at yesterday’s front page, which had no strong picture.',
  icon: 'M4 4h16v16H4z M7 8h10 M7 12h5v5H7z M15 12h2 M15 15h2',
  render: () => <TallyWebsite embedded />,
} satisfies Template;
