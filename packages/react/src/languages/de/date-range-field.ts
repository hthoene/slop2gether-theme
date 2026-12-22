import type { ComponentTexts } from '../../component-texts.js';
import { counted, number } from './text.js';

export const DateRangeField: ComponentTexts['DateRangeField'] = {
  startLabel: 'Beginn',
  endLabel: 'Ende',
  orderError: 'Das Ende darf nicht vor dem Beginn liegen.',
  disabledDateError: 'Einen Zeitraum ohne nicht verfügbare Tage wählen.',
  minDaysError: (days) =>
    `Mindestens ${counted(days, 'Kalendertag', 'Kalendertage')} wählen, Beginn und Ende eingeschlossen.`,
  maxDaysError: (days) =>
    days === 1
      ? 'Denselben Tag als Beginn und Ende wählen.'
      : `Höchstens ${number(days)} Kalendertage wählen, Beginn und Ende eingeschlossen.`,
};
