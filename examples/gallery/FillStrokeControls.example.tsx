import { useState } from 'react';
import { FillStrokeControls, Stack, type ShapePaint } from '@slop2gether/react';
import type { Example } from './gallery';

const inks = [
  { id: 'key', label: 'Key', color: '#161820' },
  { id: 'sky', label: 'Sky', color: '#243cce' },
  { id: 'sun', label: 'Sun', color: '#ffde42' },
  { id: 'paper', label: 'Paper', color: '#fff3d7' },
];

function EclipsePrint() {
  const [paint, setPaint] = useState<ShapePaint>({ fill: 'sky', stroke: 'key', strokeWidth: 5 });
  const color = (id: string | null) => inks.find((ink) => ink.id === id)?.color ?? 'none';
  return (
    <Stack style={{ maxWidth: '27rem' }}>
      <svg viewBox="0 0 400 160" role="img" aria-label="Eclipse print with overlapping discs">
        <rect width="400" height="160" fill={color('paper')} />
        <circle cx="162" cy="80" r="64" fill={color('sun')} />
        <circle
          cx="232"
          cy="80"
          r="60"
          fill={color(paint.fill)}
          stroke={color(paint.stroke)}
          strokeWidth={paint.strokeWidth}
        />
      </svg>
      <FillStrokeControls
        aria-label="Right disc"
        items={inks}
        value={paint}
        onChange={setPaint}
        style={{ '--s2g-color-swatches-width': '3.375rem' }}
      />
    </Stack>
  );
}

export default {
  group: 'Fields',
  render: EclipsePrint,
  icon: 'M3 3h12v12H3z M9 15v6h12V9h-6 M6 6h6v6H6z',
} satisfies Example;
