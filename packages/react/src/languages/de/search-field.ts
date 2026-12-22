import type { ComponentTexts } from '../../component-texts.js';
import { counted } from './text.js';

export const SearchField: ComponentTexts['SearchField'] = {
  clearLabel: 'Suche leeren',
  loadingMessage: 'Suche läuft\u00a0…',
  formatResults: (count) => (count ? counted(count, 'Ergebnis', 'Ergebnisse') : 'Keine Ergebnisse'),
};
