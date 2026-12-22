import type { ComponentTexts } from '../../component-texts.js';
import { number } from './text.js';

export const TreeView: ComponentTexts['TreeView'] = {
  previousMatchLabel: 'Vorheriger Treffer',
  nextMatchLabel: 'Nächster Treffer',
  expandAllLabel: 'Alle aufklappen',
  collapseAllLabel: 'Alle zuklappen',
  formatResults: (count) =>
    count ? `${number(count)} Treffer` : 'Keine Treffer. Andere Suche versuchen.',
  readOnlyLabel: 'Auswahl ist schreibgeschützt',
};
