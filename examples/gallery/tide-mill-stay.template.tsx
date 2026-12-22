import type { Template } from './gallery';
import { TideMillStay } from './tide-mill-stay';

export default {
  name: 'Guesthouse in a tide mill',
  order: 75,
  fullWidth: true,
  selector:
    'TideMillStay NightAvailability SiteHeader SegmentedControl DescriptionList PreviousNext ' +
    'ChoiceCard ErrorSummary FormField SiteFooter hotel guesthouse bed breakfast holiday rental ' +
    'website booking request rooms floor plans prices nights directions house rules',
  useWhen:
    'Compare five rooms with floor plans, see free nights and full prices at once, request a stay ' +
    'and find out when the road is dry.',
  icon: 'M3 21h18 M12 21V9l4-4 4 4v12 M7 11a5 5 0 1 0 .01 0 M7 11v10 M2 16h10 M15 12h2 M15 16h2',
  render: () => <TideMillStay embedded />,
} satisfies Template;
