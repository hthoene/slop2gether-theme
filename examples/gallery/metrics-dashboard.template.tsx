import type { Template } from './gallery';
import { MetricsDashboardDemo } from './metrics-dashboard';

export default {
  name: 'Metrics dashboard',
  order: 350,
  fullWidth: true,
  selector:
    'MetricsDashboard SegmentedControl ResponsiveGrid Metric BarChart DataTable ' +
    'SettingRow Switch Button Stack Typography KPI date range',
  useWhen: 'Compare visits, orders or conversion with an earlier month for each traffic source.',
  icon: 'M3 3v18h18 M7 17v-6h2v6z M12 17V5h2v12z M17 17V8h2v9z',
  render: MetricsDashboardDemo,
} satisfies Template;
