import type { ComponentTexts } from '../../component-texts.js';

export const TimecodeField: ComponentTexts['TimecodeField'] = {
  previous: 'Vorheriges Bild',
  next: 'Nächstes Bild',
  invalid: (first, last, lastFrame) =>
    `HH:MM:SS:FF von ${first} bis ${last} verwenden. Bilder laufen von 00 bis ${lastFrame}.`,
};
