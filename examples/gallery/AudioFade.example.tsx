import { useState } from 'react';
import { AudioFade, Stack, Typography } from '@slop2gether/react';
import type { Example } from './gallery';

function HarbourAmbience() {
  const [value, setValue] = useState({ fadeIn: 15, fadeOut: 35 });
  return (
    <Stack gap="small">
      <Typography as="h3" variant="heading">
        Harbour ambience · 12 s
      </Typography>
      <AudioFade
        label="Harbour ambience"
        duration={120}
        value={value}
        formatValue={(time) => (time / 10).toFixed(1) + ' s'}
        onChange={setValue}
      />
    </Stack>
  );
}

export default {
  group: 'Actions',
  render: HarbourAmbience,
  icon: 'M2 19 7 5h9l6 14M2 19h20',
} satisfies Example;
