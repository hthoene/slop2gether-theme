import { useState } from 'react';
import { ExpandableText, SegmentedControl, Typography } from '@slop2gether/react';
import type { Example } from './gallery';

function ExpandableTextDemo() {
  const [lines, setLines] = useState('3');

  return (
    <div className="field-demo">
      <SegmentedControl
        label="Preview length"
        items={[
          { value: '1', label: '1 line' },
          { value: '3', label: '3 lines' },
          { value: '5', label: '5 lines' },
        ]}
        value={lines}
        onValueChange={setLines}
      />
      <Typography as="h3" variant="heading">
        A walk through the print studio
      </Typography>
      <ExpandableText lines={Number(lines)}>
        Follow a poster from the first pencil marks to the final print. At the type cabinet, choose
        a handful of wooden letters and arrange them in a frame. Then roll ink onto the type, lay a
        sheet of paper on top and turn the wheel of the press. Take your print home on a piece of
        card so the ink can dry on the way.
      </ExpandableText>
    </div>
  );
}

export default {
  group: 'Layout',
  render: ExpandableTextDemo,
  icon: 'M4 5h16 M4 10h16 M4 15h8 M14 16l3 3 4-4',
} satisfies Example;
