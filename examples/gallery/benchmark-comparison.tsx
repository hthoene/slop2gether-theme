import { useState } from 'react';
import { DataTable, Section, SegmentedControl, Stack, Typography } from '@slop2gether/react';

const fans = [
  {
    name: 'Jay',
    low: { speed: 0.8, noise: 24, power: 2 },
    high: { speed: 1.8, noise: 36, power: 6 },
  },
  {
    name: 'Kite',
    low: { speed: 1.5, noise: 31, power: 5 },
    high: { speed: 3.6, noise: 49, power: 14 },
  },
  {
    name: 'Tern',
    low: { speed: 1.2, noise: 22, power: 4 },
    high: { speed: 2.9, noise: 32, power: 10 },
  },
];

const measurements = [
  { key: 'speed', label: 'Air speed', unit: 'm/s', better: 'Higher' },
  { key: 'noise', label: 'Noise', unit: 'dBA', better: 'Lower' },
  { key: 'power', label: 'Power', unit: 'W', better: 'Lower' },
] as const;

function Readings({ setting }: { setting: string }) {
  return (
    <DataTable
      caption={`${setting} setting after 10 minutes`}
      style={{
        '--s2g-table-inset': 'clamp(var(--s2g-space-1), 2%, var(--s2g-space-3))',
        '--s2g-table-column-min': '4ch',
      }}
    >
      <thead>
        <tr>
          <th scope="col">Metric</th>
          {fans.map(({ name }) => (
            <th scope="col" key={name} data-numeric style={{ minInlineSize: '3ch' }}>
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {measurements.map(({ key, label, unit, better }) => (
          <tr key={key}>
            <th scope="row">
              {label} ({unit})<Typography variant="caption">{better} is better</Typography>
            </th>
            {fans.map(({ name, low, high }) => (
              <td key={name} data-numeric style={{ minInlineSize: '3ch' }}>
                {setting === 'Low' ? low[key] : high[key]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </DataTable>
  );
}

export function BenchmarkComparison() {
  const [setting, setSetting] = useState('High');
  return (
    <Section
      heading="Desk fans for a quiet room"
      headingAs="h3"
      intro="Illustrative data for three fans with oscillation off."
      style={{
        '--s2g-section-max-width': '36rem',
        '--s2g-section-padding': 'var(--s2g-space-4) 0',
      }}
    >
      <Stack>
        <Stack direction="row" justify="space-between">
          <strong>Fan setting</strong>
          <SegmentedControl
            label="Fan setting"
            items={[
              { value: 'Low', label: 'Low' },
              { value: 'High', label: 'High' },
            ]}
            value={setting}
            onValueChange={setSetting}
          />
        </Stack>
        <Readings setting={setting} />
        <Typography variant="caption">
          Air speed and noise are measured 1&nbsp;m in front of each fan. Power is measured at the
          wall outlet.
        </Typography>
      </Stack>
    </Section>
  );
}
