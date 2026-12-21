import { useState } from 'react';
import { SegmentedControl, Typography } from '@slop2gether/react';
import type { Example } from './gallery';

function TypographyDemo() {
  const [variant, setVariant] = useState('title');
  return (
    <div className="field-demo">
      <SegmentedControl
        label="Heading style"
        items={[
          { value: 'title', label: 'Title' },
          { value: 'heading', label: 'Heading' },
        ]}
        value={variant}
        onValueChange={setVariant}
      />
      <Typography as="h3" variant={variant === 'title' ? 'title' : 'heading'}>
        Photographing the night sky
      </Typography>
      <Typography>
        Meet at the north pier just before sunset. Bring a tripod and a warm layer for the walk
        back.
      </Typography>
      <Typography variant="caption">
        Questions? Email photography-workshops@
        <wbr />
        northpier.example.com
      </Typography>
    </div>
  );
}

export default {
  group: 'Layout',
  render: TypographyDemo,
  icon: 'M3 8V5h18v3 M12 5v14 M8 19h8',
} satisfies Example;
