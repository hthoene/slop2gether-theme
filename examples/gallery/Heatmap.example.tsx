import { Heatmap, Stack, Typography } from '@slop2gether/react';
import type { Example } from './gallery';
import { poolOccupancy } from './pool-occupancy';

function PoolOccupancy() {
  return (
    <Stack gap="small">
      <Typography variant="caption">
        Reedbank Pool was quietest at 10:00 on Thursday (0%) and Tuesday (4%).
      </Typography>
      <Heatmap {...poolOccupancy} />
    </Stack>
  );
}

export default {
  group: 'Data',
  fullWidth: true,
  render: PoolOccupancy,
  icon: 'M3 3h18v18H3z M9 3v18 M15 3v18 M3 9h18 M3 15h18 M4 8l4-4 M10 14l4-4 M16 20l4-4',
} satisfies Example;
