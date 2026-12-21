import { useState } from 'react';
import { BarChart, Section, SegmentedControl, Stack, Typography } from '@slop2gether/react';

const fans = [
  { id: 'finch', label: 'Finch 15', speed: 1.8, noise: 36, power: 6 },
  { id: 'kite', label: 'Kite 20', speed: 3.6, noise: 49, power: 14 },
  { id: 'tern', label: 'Tern 25', speed: 2.9, noise: 32, power: 10 },
];

const measurements = [
  { value: 'speed', label: 'Air speed', max: 4, unit: 'm/s', better: 'Higher' },
  { value: 'noise', label: 'Noise', max: 60, unit: 'dBA', better: 'Lower' },
  { value: 'power', label: 'Power', max: 16, unit: 'W', better: 'Lower' },
] as const;

export function BenchmarkComparison() {
  const [selected, setSelected] = useState<string>(measurements[0].value);
  const metric = measurements.find((item) => item.value === selected) ?? measurements[0];
  const formatValue = (value: number) => `${value}\u00a0${metric.unit}`;

  return (
    <Section
      heading="Desk fans at full speed"
      headingAs="h3"
      intro="Illustrative readings after 10 minutes on the highest setting."
      style={{
        '--s2g-section-max-width': '36rem',
        '--s2g-section-padding': 'var(--s2g-space-4) 0',
      }}
    >
      <Stack gap="large">
        <SegmentedControl
          label="Fan measurement"
          items={measurements}
          value={metric.value}
          onValueChange={setSelected}
        />
        <Stack direction="row" justify="space-between" gap="small" role="status">
          <strong>{metric.better} is better</strong>
          <Typography as="span" variant="caption">
            Scale 0–{formatValue(metric.max)}
          </Typography>
        </Stack>
        <BarChart
          aria-label={`${metric.label} by desk fan`}
          items={fans.map((fan) => ({
            id: fan.id,
            label: fan.label,
            value: fan[metric.value],
          }))}
          max={metric.max}
          formatValue={formatValue}
        />
        <Typography variant="caption">
          Air speed and noise are measured 1&nbsp;m in front of each fan with oscillation off. Power
          is measured at the wall outlet.
        </Typography>
      </Stack>
    </Section>
  );
}
