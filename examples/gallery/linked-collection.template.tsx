import type { Template } from './gallery';
import { OstreyWebsite } from './ostrey-website';

export default {
  name: 'Linked collection',
  order: 85,
  fullWidth: true,
  selector:
    'OstreyWebsite SiteHeader SearchField FacetLinks ActiveFilters Highlight Breadcrumbs PreviousNext ' +
    'RelatedReading DescriptionList Prose EmptyState museum archive catalog website register index ' +
    'people places years routing addresses back button repair island',
  useWhen:
    'Search 34 mended things for “copper”, open one, follow its people and places, then go back to where you were.',
  icon: 'M3 9h18 M3 20h18 M5 9V4h4v5 M12 9V3h3v6 M6 20v-7h5v7 M15 20v-5h4v5',
  render: () => <OstreyWebsite embedded />,
} satisfies Template;
