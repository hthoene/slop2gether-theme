import { CrossingReport } from './crossing-report';
import type { Template } from './gallery';

export default {
  name: 'Town report',
  order: 95,
  fullWidth: true,
  selector:
    'CrossingReport SiteHeader ArticleHeader TableOfContents Footnotes Prose Figure Heatmap Histogram ' +
    'BarChart LineChart ScatterPlot DataTable SiteFooter article research survey findings charts ' +
    'sources level crossing print',
  useWhen:
    'Read why the barriers at a level crossing stay down, with each chart and table beside the text it ' +
    'supports. Print the report or download its data.',
  icon: 'M5 3h14v18H5z M8 7h8 M8 11h3 M9 18v-3 M12 18v-5 M15 18v-2',
  render: () => <CrossingReport embedded />,
} satisfies Template;
