import type { ComponentTexts } from '../../component-texts.js';
import { counted } from './text.js';

export const MobileSearch: ComponentTexts['MobileSearch'] = {
  backLabel: 'Zurück',
  recentLabel: 'Letzte Suchen',
  removeLabel: (query) => `${query} aus den letzten Suchen entfernen`,
  formatResults: (count, query) =>
    count ? counted(count, 'Ergebnis', 'Ergebnisse') : `Keine Ergebnisse für „${query}“`,
  suggestionsLabel: 'Vorschläge',
};
