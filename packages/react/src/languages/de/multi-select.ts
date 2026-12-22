import type { ComponentTexts } from '../../component-texts.js';
import { counted, number } from './text.js';

export const MultiSelect: ComponentTexts['MultiSelect'] = {
  fixedLabel: (label) => `Erforderlich: ${label}`,
  selectedLabel: 'Ausgewählte Optionen',
  readOnlyLabel: 'Schreibgeschützt',
  moreLabel: (count) => `${counted(count, 'weitere Option', 'weitere Optionen')} anzeigen`,
  collapseLabel: 'Weniger Optionen anzeigen',
  removeLabel: (label) => `${label} entfernen`,
  allSelectedMessage: 'Alle Optionen ausgewählt.',
  selectionCount: (count, limit) => `${number(count)} von ${number(limit)} ausgewählt`,
  unlimitedCountLabel: (count) => `${number(count)} ausgewählt`,
  limitMessage: 'Limit erreicht. Für eine weitere Auswahl zuerst eine entfernen.',
  fixedLimitMessage: 'Auswahllimit erreicht.',
  noSelectionsMessage: 'Keine Auswahl möglich.',
};
