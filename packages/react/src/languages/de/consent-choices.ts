import { ConsentChoices as themeTexts } from '@slop2gether/theme/languages/de.mjs';
import type { ComponentTexts } from '../../component-texts.js';

export const ConsentChoices: ComponentTexts['ConsentChoices'] = {
  decline: 'Ablehnen',
  accept: 'Zustimmen',
  choose: 'Nach Zweck auswählen',
  settings: 'Datenschutzeinstellungen',
  declineAll: 'Alle ablehnen',
  acceptAll: 'Allen zustimmen',
  done: 'Fertig',
  ...themeTexts,
};
