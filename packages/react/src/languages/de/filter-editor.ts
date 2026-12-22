import type { ComponentTexts } from '../../component-texts.js';
import { number } from './text.js';

export const FilterEditor: ComponentTexts['FilterEditor'] = {
  match: 'Regeln verknüpfen',
  all: 'Alle erfüllen',
  any: 'Eine erfüllen',
  rule: (position) => `Regel ${number(position)}`,
  field: 'Feld',
  comparison: 'Vergleich',
  value: 'Wert',
  add: 'Regel hinzufügen',
  remove: (position) => `Regel ${number(position)} entfernen`,
  clear: 'Alle entfernen',
};
