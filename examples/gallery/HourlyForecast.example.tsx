import { HourlyForecast, Stack, Typography } from '@slop2gether/react';
import type { Example } from './gallery';
import { week } from './gullmere';

function ForecastDemo() {
  const morning = week[0].hours.filter(({ time }) => time >= '04:00' && time < '09:00');
  return (
    <Stack gap="small">
      <Typography variant="caption">Gullmere Bay · 14 June · Sample forecast</Typography>
      <HourlyForecast label="Gullmere Bay, 14 June" hours={morning} />
    </Stack>
  );
}

export default {
  group: 'Data',
  render: ForecastDemo,
  icon: 'M6 15a4 4 0 0 1-1-8 7 7 0 0 1 13 1 4 4 0 0 1 0 8M9 14l-2 5m7-5-3 7m6-3-1 3',
} satisfies Example;
