import type { ComponentTexts } from '../../component-texts.js';

export const Meter: ComponentTexts['Meter'] = {
  belowRangeLabel: 'Unter dem Bereich',
  withinRangeLabel: 'Im Bereich',
  aboveRangeLabel: 'Über dem Bereich',
  formatThresholdDifference: (difference, distance) => {
    if (difference < 0) return `${distance} unter dem Schwellenwert`;
    return difference > 0 ? `${distance} über dem Schwellenwert` : 'Schwellenwert erreicht';
  },
};
