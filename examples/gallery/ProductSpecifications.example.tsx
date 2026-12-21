import { ProductSpecifications } from '@slop2gether/react';
import type { Example } from './gallery';

const groups = [
  {
    id: 'packed',
    heading: 'In the bag',
    items: [
      { id: 'length', label: 'Folded length', value: 39, unit: 'cm' },
      { id: 'weight', label: 'Weight with head', value: '1.28', unit: 'kg' },
    ],
  },
  {
    id: 'height',
    heading: 'Shooting height',
    items: [
      { id: 'low', label: 'Legs spread flat', value: 14, unit: 'cm' },
      { id: 'down', label: 'Centre column down', value: 127, unit: 'cm' },
      { id: 'up', label: 'Centre column raised', value: 152, unit: 'cm' },
    ],
  },
  {
    id: 'mount',
    heading: 'Camera mount',
    items: [
      { id: 'load', label: 'Camera and lens limit', value: 6, unit: 'kg' },
      { id: 'plate', label: 'Quick release', value: 'Arca-style plate with a ¼″–20 screw' },
    ],
  },
];

function ProductSpecificationsDemo() {
  return (
    <ProductSpecifications
      heading="Ridge 4 travel tripod"
      headingAs="h3"
      intro="Heights run from the ground to the camera plate with the ball head fitted."
      groups={groups}
      style={{
        '--s2g-section-max-width': '52rem',
        '--s2g-section-padding': 'var(--s2g-space-3) 0',
      }}
    />
  );
}

export default {
  fullWidth: true,
  group: 'Layout',
  render: ProductSpecificationsDemo,
  icon: 'M3 4h18v16H3zM3 9h18M3 14h18M12 9v11',
} satisfies Example;
