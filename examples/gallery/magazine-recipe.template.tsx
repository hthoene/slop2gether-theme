import type { Template } from './gallery';
import { MagazineRecipe } from './magazine-recipe';

export default {
  name: 'Magazine recipe',
  order: 100,
  fullWidth: true,
  selector:
    'MagazineRecipe SiteHeader Hero Section DescriptionList SegmentedControl IllustratedSteps ' +
    'SiteFooter cooking website ingredients portions servings panzanella',
  useWhen: 'Scale a tomato bread salad for your table and follow the quantities in each step.',
  icon: 'M4 3v6a3 3 0 0 0 6 0V3 M7 3v18 M19 21V3q-5 2-5 10h5',
  render: () => <MagazineRecipe embedded />,
} satisfies Template;
