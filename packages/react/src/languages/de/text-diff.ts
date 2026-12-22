import type { ComponentTexts } from '../../component-texts.js';
import { number } from './text.js';

export const TextDiff: ComponentTexts['TextDiff'] = {
  before: 'Vorher',
  after: 'Nachher',
  previous: 'Vorherige Änderung',
  next: 'Nächste Änderung',
  added: 'Hinzugefügt',
  removed: 'Entfernt',
  changed: 'Geändert',
  identical: 'Keine Änderungen',
  blank: 'Leere Zeile',
  decision: 'Entscheidung',
  pending: 'Offen',
  accepted: 'Angenommen',
  rejected: 'Abgelehnt',
  accept: 'Annehmen',
  reject: 'Ablehnen',
  undo: 'Rückgängig',
  nextPending: (count) => `Nächste offene (${number(count)})`,
  complete: 'Alles geprüft',
  preview: 'Vorschau',
  changes: 'Änderungen',
  pendingHint: 'Bei offenen Änderungen bleibt der ursprüngliche Text.',
  empty: 'Leerer Entwurf',
  position: (index, total) => `${number(index)} von ${number(total)}`,
};
