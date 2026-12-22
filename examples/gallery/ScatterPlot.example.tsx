import { ScatterPlot, Stack, Typography } from '@slop2gether/react';
import type { Example } from './gallery';

const routes = [
  { label: 'Heron Pond Circuit', x: 3.2, y: 60 },
  { label: 'Alder Mill Loop', x: 5.1, y: 140 },
  { label: 'Cinder Stair', x: 6.4, y: 780 },
  { label: 'Quarry Rim', x: 7.8, y: 310 },
  { label: 'Orra’s Well', x: 9.3, y: 395 },
  { label: 'Larkhollow Traverse', x: 11.2, y: 520 },
  { label: 'Old Tramway', x: 12.6, y: 110 },
  { label: 'Vessel Ridge', x: 14.7, y: 845 },
  { label: 'Three Cairns Round', x: 16.9, y: 960 },
  { label: 'Low Water Path', x: 18.5, y: 180 },
];

function HikingRoutes() {
  return (
    <Stack gap="small">
      <Typography variant="caption">
        Longer walks usually climb more. Cinder Stair gains 780&nbsp;m in 6.4&nbsp;km, while Low
        Water Path gains only 180&nbsp;m over 18.5&nbsp;km.
      </Typography>
      <ScatterPlot
        label="Day walks in the Ferrow Hills"
        itemHeading="Route"
        items={routes}
        xAxis={{
          label: 'Distance',
          unit: 'km',
          min: 0,
          format: (value) => value.toFixed(1),
          formatTick: String,
        }}
        yAxis={{ label: 'Elevation gain', unit: 'm', min: 0 }}
      />
    </Stack>
  );
}

export default {
  group: 'Data',
  fullWidth: true,
  render: HikingRoutes,
  icon: 'M3 3v18h18 M8 16h.01 M11 11h.01 M14 14h.01 M16 8h.01 M20 5h.01',
} satisfies Example;
