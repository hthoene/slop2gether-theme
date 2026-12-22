import type { Template } from './gallery';
import { OnlineShop } from './online-shop';
import { resetShop } from './shop-storage';

export default {
  name: 'Online shop',
  order: 70,
  fullWidth: true,
  selector:
    'OnlineShop SiteHeader ProductSpecs ImageGallery ChoiceCard Basket FormSteps ErrorSummary ' +
    'SiteFooter ecommerce store website product page cart checkout brooms',
  useWhen:
    'Match a broom to your floor, change your basket and place a sample order. ' +
    'Your basket and details stay on this device until you order or reset.',
  icon: 'M3 9h18l-2 11H5z M8 9l3-6 M16 9l-3-6 M9 13v4 M15 13v4',
  render: () => <OnlineShop embedded />,
  onReset: resetShop,
} satisfies Template;
