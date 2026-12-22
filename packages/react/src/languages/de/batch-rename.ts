import type { ComponentTexts } from '../../component-texts.js';
import { number } from './text.js';

export const BatchRename: ComponentTexts['BatchRename'] = {
  mode: 'Art der Umbenennung',
  number: 'Nummerieren',
  replace: 'Text ersetzen',
  base: 'Gemeinsamer Name',
  start: 'Beginnen bei',
  find: 'Suchen (Groß-/Kleinschreibung beachten)',
  replacement: 'Ersetzen durch',
  current: 'Bisheriger Name',
  next: 'Neuer Name',
  hint: 'Dateiendungen bleiben gleich.',
  missingFind: 'Suchtext eingeben.',
  missingBase: 'Gemeinsamen Namen eingeben.',
  badStart: 'Für die erste Nummer 1 bis 9 Ziffern verwenden.',
  invalid: 'Einen anderen Namen als „.“ oder „..“ ohne Schrägstriche verwenden.',
  duplicate: 'Mehrere Einträge hier hätten denselben Namen.',
  occupied: 'Ein anderer Eintrag in diesem Ordner heißt bereits so.',
  unchanged: 'Kein Name würde sich ändern.',
  summary: (changes, errors) =>
    errors
      ? `Zu korrigierende Namen · ${number(errors)}`
      : `Zu ändernde Namen · ${number(changes)}`,
};
