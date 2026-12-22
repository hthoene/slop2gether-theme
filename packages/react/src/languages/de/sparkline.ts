import type { ComponentTexts } from '../../component-texts.js';

export const Sparkline: ComponentTexts['Sparkline'] = {
  targetDifferenceLabel: (target) => `gegenüber ${target}`,
  belowRangeLabel: 'Unter dem Bereich',
  withinRangeLabel: 'Im Bereich',
  aboveRangeLabel: 'Über dem Bereich',
  lowestLabel: 'Tiefster Wert',
  highestLabel: 'Höchster Wert',
};
