import { Calendar as themeTexts } from '@slop2gether/theme/languages/de.mjs';
import type { ComponentTexts } from '../../component-texts.js';
import { counted, number } from './text.js';

export const Calendar: ComponentTexts['Calendar'] = {
  ...themeTexts,
  minDaysError: (days) => `Mindestens ${counted(days, 'Kalendertag', 'Kalendertage')} wählen.`,
  maxDaysError: (days) =>
    days === 1
      ? 'Denselben Tag als Beginn und Ende wählen.'
      : `Höchstens ${number(days)} Kalendertage wählen.`,
};
