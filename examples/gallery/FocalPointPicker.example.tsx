import { useState } from 'react';
import { FocalPointPicker, Stack, Typography } from '@slop2gether/react';
import type { Example } from './gallery';
import { Kingfisher } from './kingfisher';

function PrintDetail() {
  const [point, setPoint] = useState({ x: 50, y: 50 });
  return (
    <Stack gap="small">
      <Typography as="h3" variant="heading">
        After the rain · Print detail at 200%
      </Typography>
      <div style={{ overflow: 'hidden', aspectRatio: '3 / 2' }}>
        <div style={{ scale: '2', transformOrigin: point.x + '% ' + point.y + '%', lineHeight: 0 }}>
          <Kingfisher />
        </div>
      </div>
      <FocalPointPicker label="Detail" value={point} onChange={setPoint}>
        <Kingfisher />
      </FocalPointPicker>
    </Stack>
  );
}

export default {
  group: 'Actions',
  render: PrintDetail,
  icon: 'M12 2v6m0 8v6M2 12h6m8 0h6M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0',
} satisfies Example;
