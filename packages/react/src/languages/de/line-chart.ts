import type { ComponentTexts } from '../../component-texts.js';

export const LineChart: ComponentTexts['LineChart'] = {
  differenceLabel: (later, earlier) => `${later} minus ${earlier}`,
  targetDifferenceLabel: (target) => `gegenüber ${target}`,
  belowRangeLabel: 'Unter dem Bereich',
  withinRangeLabel: 'Im Bereich',
  aboveRangeLabel: 'Über dem Bereich',
  latestLabel: 'Neuester Wert',
  lowestLabel: 'Tiefster Wert',
  highestLabel: 'Höchster Wert',
  missingLabel: 'Keine Daten',
  timeLabel: 'Zeit',
};
