import type { ComponentTexts } from '../../component-texts.js';

export const CommandPalette: ComponentTexts['CommandPalette'] = {
  pinnedLabel: 'Angeheftet',
  formatPinLabel: (label, pinned) => `${label} ${pinned ? 'lösen' : 'anheften'}`,
  pinToolbarLabel: 'Befehle anheften',
  pinHint: 'Mit ↑ und ↓ bewegen · Eingabetaste heftet an oder löst',
  recentLabel: 'Zuletzt verwendet',
  clearRecentLabel: 'Verlauf leeren',
  searchLabel: 'Aktionen suchen',
  closeLabel: 'Schließen',
  emptyMessage: 'Keine Aktionen gefunden. Andere Suche versuchen.',
  unavailableLabel: 'Nicht verfügbar',
  unavailableMessage: 'Kein Treffer ist verfügbar.',
  hint: '↑ ↓ zum Bewegen · Eingabetaste zum Ausführen',
  loadingMessage: 'Suche läuft\u00a0…',
  errorMessage: 'Suche fehlgeschlagen.',
  retryLabel: 'Erneut versuchen',
  formatResults: (total, available) => {
    const count = `${total} Treffer`;
    return available < total ? `${count}, ${available} verfügbar` : count;
  },
};
