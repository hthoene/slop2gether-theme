import { useState } from 'react';
import { PivotTable } from '@slop2gether/react';
import type { Example } from './gallery';

const runs = [
  { paper: 'Bond', ink: 'Blue', format: 'A3', copies: 180 },
  { paper: 'Kraft', ink: 'Red', format: 'A4', copies: 70 },
  { paper: 'Linen', ink: 'Blue', format: 'A5', copies: 50 },
  { paper: 'Bond', ink: 'Moss', format: 'A5', copies: 240 },
  { paper: 'Bond', ink: 'Blue', format: 'A3', copies: 100 },
  { paper: 'Linen', ink: 'Red', format: 'A5', copies: 300 },
  { paper: 'Kraft', ink: 'Moss', format: 'A4', copies: 60 },
  { paper: 'Kraft', ink: 'Blue', format: 'A3', copies: 125 },
  { paper: 'Bond', ink: 'Red', format: 'A4', copies: 90 },
  { paper: 'Linen', ink: 'Moss', format: 'A5', copies: 150 },
];

function PressReport() {
  const [value, setValue] = useState({ row: 'paper', column: 'ink', measure: 'copies' });
  return (
    <PivotTable
      caption="Risograph runs"
      items={runs}
      dimensions={[
        { value: 'paper', label: 'Paper', group: (run) => run.paper },
        { value: 'ink', label: 'Ink', group: (run) => run.ink },
        { value: 'format', label: 'Format', group: (run) => run.format },
      ]}
      measures={[
        { value: 'jobs', label: 'Jobs' },
        {
          value: 'copies',
          label: 'Copies',
          amount: (run) => run.copies,
          format: new Intl.NumberFormat('en').format,
        },
      ]}
      value={value}
      onValueChange={setValue}
    />
  );
}

export default {
  group: 'Data',
  fullWidth: true,
  render: PressReport,
  icon: 'M3 4h18v16H3z M3 9h18 M9 4v16 M3 15h18 M15 9v11',
} satisfies Example;
