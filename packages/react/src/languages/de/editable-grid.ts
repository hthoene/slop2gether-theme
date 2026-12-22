import type { ComponentTexts } from '../../component-texts.js';

export const EditableGrid: ComponentTexts['EditableGrid'] = {
  copy: 'Kopieren',
  paste: 'Einfügen',
  fillDown: 'Nach unten ausfüllen',
  filled: 'Nach unten ausgefüllt.',
  fillRejected: 'Nichts ausgefüllt.',
  undoFill: 'Ausfüllen rückgängig machen',
  undone: 'Ausfüllen rückgängig gemacht.',
  copied: 'Kopiert.',
  pasted: 'Eingefügt.',
  rejected: 'Nichts eingefügt.',
  readOnly: 'Schreibgeschützt.',
  outside: 'Der Block reicht über die Tabelle hinaus.',
  shape: 'Einen rechteckigen Block mit durch Tabulatoren getrennten Werten einfügen.',
  denied: 'Zwischenablage nicht verfügbar. Zelle auswählen und Tastenkürzel verwenden.',
  number: 'Eine Zahl mit Komma oder Punkt als Dezimalzeichen eingeben.',
  navigate:
    'Zum Bearbeiten erneut tippen oder die Eingabetaste drücken. ' +
    'Zum Auswählen ziehen oder Umschalt + Pfeiltasten verwenden.',
  extend: 'Erweitern',
  corner: 'Die gegenüberliegende Ecke wählen.',
  selected: 'Ausgewählt',
  selection: (label, size) => `${label}: ${size}`,
  edit: 'Eingabetaste übernimmt, Esc bricht ab.',
  apply: 'Änderung übernehmen',
  cancel: 'Bearbeitung abbrechen',
};
