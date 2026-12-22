import type { ComponentTexts } from '../../component-texts.js';
import { number } from './text.js';

export const ComboboxOptions: ComponentTexts['ComboboxOptions'] = {
  listLabel: 'Optionen',
  unavailableLabel: 'Nicht verfügbar',
  minQueryMessage: (length) => `Für die Suche mindestens ${number(length)} Zeichen eingeben.`,
  loadingMessage: 'Vorschläge werden geladen\u00a0…',
  errorMessage: 'Vorschläge konnten nicht geladen werden.',
  retryLabel: 'Erneut versuchen',
  emptyMessage: 'Keine Treffer. Andere Suche versuchen.',
};
