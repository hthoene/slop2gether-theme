import { useState } from 'react';
import { Hero, SegmentedControl } from '@slop2gether/react';
import { NorthPoint } from './north-point';
import type { Example } from './gallery';

function HeroDemo() {
  const [ink, setInk] = useState('both');
  return (
    <Hero
      headingAs="h3"
      heading="North Point at dusk"
      description={
        'One linocut, two blocks. View the red block alone to see how a few slivers of ink ' +
        'catch the light on the water.'
      }
      actions={
        <SegmentedControl
          label="Print layers"
          items={[
            { value: 'both', label: 'Both inks' },
            { value: 'red', label: 'Red' },
            { value: 'blue', label: 'Blue' },
          ]}
          value={ink}
          onValueChange={setInk}
        />
      }
      media={<NorthPoint ink={ink} />}
    />
  );
}

export default {
  fullWidth: true,
  group: 'Layout',
  render: HeroDemo,
  icon: 'M3 5h18v14H3z M6 9h5 M6 12h3 M6 15h4 M13 16l2-4 3 4z',
} satisfies Example;
