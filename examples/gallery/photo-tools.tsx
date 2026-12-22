import type { PhotoAdjustment } from '@slop2gether/react';

export const proofPresets = {
  Neutral: { brightness: 0, contrast: 0, saturate: 0 },
  Vivid: { brightness: -15, contrast: 12, saturate: 45 },
  Fade: { brightness: 18, contrast: -22, saturate: -35 },
  Mono: { brightness: 8, contrast: 28, saturate: -100 },
};

const tools = [
  {
    id: 'brightness',
    label: 'Light',
    path:
      'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2' +
      'M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  },
  {
    id: 'contrast',
    label: 'Contrast',
    path: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 3v18a9 9 0 0 0 0-18Z',
  },
  {
    id: 'saturate',
    label: 'Color',
    path: 'M12 2C10 6 5 10 5 14a7 7 0 0 0 14 0c0-4-5-8-7-12ZM9 14a3 3 0 0 0 3 3',
  },
];

export function proofTools(values: Record<string, number>): PhotoAdjustment[] {
  return tools.map(({ id, label, path }) => ({
    id,
    label,
    value: values[id],
    min: -100,
    max: 100,
    neutral: 0,
    formatValue: (value) => (value > 0 ? '+' + value : String(value)),
    icon: (
      <svg
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill={id === 'contrast' ? 'currentColor' : 'none'}
        fillRule="evenodd"
      >
        <path d={path} />
      </svg>
    ),
  }));
}

export function photoFilter(values: Record<string, number>) {
  return tools.map(({ id }) => `${id}(${100 + values[id]}%)`).join(' ');
}
