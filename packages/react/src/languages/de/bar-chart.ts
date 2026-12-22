import type { ComponentTexts } from '../../component-texts.js';

export const BarChart: ComponentTexts['BarChart'] = {
  differenceLabel: (later, earlier) => `${later} minus ${earlier}`,
  targetDifferenceLabel: (target) => `gegenüber ${target}`,
  belowRangeLabel: 'Unter dem Bereich',
  withinRangeLabel: 'Im Bereich',
  aboveRangeLabel: 'Über dem Bereich',
  missingLabel: 'Keine Daten',
  lowestLabel: 'Tiefster Wert',
  highestLabel: 'Höchster Wert',
};
