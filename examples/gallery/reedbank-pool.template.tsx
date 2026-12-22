import type { Template } from './gallery';
import { ReedbankPool } from './reedbank-pool';

export default {
  name: 'Reedbank Pool',
  order: 120,
  fullWidth: true,
  selector:
    'ReedbankPool SiteHeader Hero Section DescriptionList Heatmap SiteFooter swimming website ' +
    'opening hours admission prices occupancy quiet times directions',
  useWhen: 'Plan a swim, check entry prices and find quieter hours across the week.',
  icon:
    'M6 14V5a2 2 0 0 1 4 0 M14 14V5a2 2 0 0 1 4 0 M6 8h8 M6 12h8 ' +
    'M2 16q2-2 5 0t5 0 5 0 5 0 M2 20q2-2 5 0t5 0 5 0 5 0',
  render: () => <ReedbankPool embedded />,
} satisfies Template;
