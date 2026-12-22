import type { ComponentTexts } from '../../component-texts.js';
import { number } from './text.js';

export const DocumentTabs: ComponentTexts['DocumentTabs'] = {
  unsaved: 'Nicht gespeicherte Änderungen',
  close: (name) => `${name} schließen`,
  discardTitle: (name) => `Änderungen an „${name}“ verwerfen?`,
  discard: 'Verwerfen und schließen',
  cancel: 'Weiter bearbeiten',
  menu: 'Dokument wechseln oder verschieben',
  earlier: 'Tab nach vorn verschieben',
  later: 'Tab nach hinten verschieben',
  moved: (name, position, total) =>
    `${name} auf Position ${number(position)} von ${number(total)} verschoben.`,
};
