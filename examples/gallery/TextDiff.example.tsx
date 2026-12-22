import { TextDiff } from '@slop2gether/react';
import type { Example } from './gallery';

export default {
  group: 'Data',
  fullWidth: true,
  icon: 'M3 4h18v16H3z M12 4v16 M5 10h5 M14 14h5 M16.5 11.5v5',
  render: () => (
    <TextDiff
      label="Sound walk programme"
      labels={{ before: 'Printed programme', after: 'Rain plan' }}
      before={`Harbour sound walk · Sunday
Meet at the west pier at 08:30.
Bring a folding stool.
Headphones supplied at check-in.
The walk ends at the ropeworks.`}
      after={`Harbour sound walk · Sunday
Meet at the covered market at 09:00.
Headphones supplied at check-in.
Pick up a dry bag for the recorder.
The walk ends at the ropeworks.`}
    />
  ),
} satisfies Example;
