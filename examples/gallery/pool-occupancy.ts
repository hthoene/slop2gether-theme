import type { HeatmapProps } from '@slop2gether/react';

const poolHours: HeatmapProps['rows'] = [
  { label: '06:00', values: [27, 21, 18, 24, 16, 'closed', 'closed'] },
  { label: '07:00', values: [56, 49, 45, 54, 41, 12, 'closed'] },
  { label: '08:00', values: [38, 42, 34, 39, 29, 32, 14] },
  { label: '09:00', values: [22, 16, 11, 19, 17, 58, 38] },
  { label: '10:00', values: [12, 4, 8, 0, 10, 78, 62] },
  { label: '11:00', values: [19, 9, 15, 7, 18, 85, 74] },
  { label: '12:00', values: [46, 38, 35, 40, 43, 74, 65] },
  { label: '13:00', values: [31, 29, null, 25, 30, 55, 59] },
  { label: '14:00', values: [15, 18, 23, 16, 22, 67, 63] },
  { label: '15:00', values: [28, 33, 39, 27, 36, 76, 80] },
  { label: '16:00', values: [54, 61, 58, 59, 64, 69, 73] },
  { label: '17:00', values: [81, 77, 73, 82, 71, 52, 48] },
  { label: '18:00', values: [94, 89, 84, 91, 83, 39, 'closed'] },
  { label: '19:00', values: [66, 58, 62, 64, 51, 'closed', 'closed'] },
];

export const poolOccupancy = {
  caption: 'Pool occupancy · 14–20 Dec 2026 · Sample data',
  rowHeading: 'Hour',
  columns: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  rows: poolHours,
  scale: [
    { from: 0, label: '0–24%' },
    { from: 25, label: '25–49%' },
    { from: 50, label: '50–74%' },
    { from: 75, label: '75–100%' },
  ],
  format: (value) => value + '%',
} satisfies HeatmapProps;
