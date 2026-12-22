import { Heatmap, Stack, Typography } from '@slop2gether/react';
import type { Example } from './gallery';
import { poolHours } from './pool-occupancy';

function PoolOccupancy() {
  return (
    <Stack gap="small">
      <Typography variant="caption">
        Reedbank Pool was quietest at 10:00 on Thursday (0%) and Tuesday (4%).
      </Typography>
      <Heatmap
        caption="Pool occupancy · 14–20 Dec 2026 · Sample data"
        rowHeading="Hour"
        columns={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']}
        rows={poolHours}
        scale={[
          { from: 0, label: '0–24%' },
          { from: 25, label: '25–49%' },
          { from: 50, label: '50–74%' },
          { from: 75, label: '75–100%' },
        ]}
        format={(value) => value + '%'}
      />
    </Stack>
  );
}

export default {
  group: 'Data',
  fullWidth: true,
  render: PoolOccupancy,
  icon: 'M3 3h18v18H3z M9 3v18 M15 3v18 M3 9h18 M3 15h18 M4 8l4-4 M10 14l4-4 M16 20l4-4',
} satisfies Example;
