import { LapTimes } from '@slop2gether/react';
import type { Example } from './gallery';

export default {
  group: 'Data',
  render: () => (
    <LapTimes label="Bendline 400 m laps" totalsMs={[84120, 167300, 248720, 331360, 413430]} />
  ),
  icon: 'M2 5h20M2 12h20M2 19h20M7 3v18M15 3v18',
} satisfies Example;
