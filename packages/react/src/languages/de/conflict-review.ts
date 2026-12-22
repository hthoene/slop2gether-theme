import type { ComponentTexts } from '../../component-texts.js';
import { number } from './text.js';

export const ConflictReview: ComponentTexts['ConflictReview'] = {
  whole: 'Gesamter Eintrag',
  useAll: 'Alles behalten',
  keep: 'Eintrag behalten',
  remove: 'Eintrag löschen',
  deleted: 'Gelöscht',
  both: 'Beide behalten',
  settled: 'Bereits geklärt',
  clear: 'Auswahl aufheben',
  apply: 'Entscheidung speichern',
  progress: (chosen, total) => `${number(chosen)} von ${number(total)} gewählt`,
  missing: (label) => `Eine Fassung für „${label}“ wählen.`,
};
