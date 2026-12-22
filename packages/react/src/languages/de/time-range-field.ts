import type { ComponentTexts } from '../../component-texts.js';
import { counted } from './text.js';

export const TimeRangeField: ComponentTexts['TimeRangeField'] = {
  startLabel: 'Beginn',
  endLabel: 'Ende',
  startPickerLabel: 'Beginn wählen',
  endPickerLabel: 'Ende wählen',
  disabledTimeError: 'Einen Zeitraum ohne nicht verfügbare Zeiten wählen.',
  minMinutesError: (minutes) =>
    `Einen Zeitraum von mindestens ${counted(minutes, 'Minute', 'Minuten')} wählen.`,
  maxMinutesError: (minutes) =>
    `Einen Zeitraum von höchstens ${counted(minutes, 'Minute', 'Minuten')} wählen.`,
  duration: (duration) => `Dauer: ${duration}`,
  orderError: 'Das Ende darf nicht vor dem Beginn liegen.',
  overnightHint: 'Endet am Folgetag.',
};
