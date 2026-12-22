import type { ComponentTexts } from '../../component-texts.js';
import { number } from './text.js';

export const PageRangeField: ComponentTexts['PageRangeField'] = {
  nothingAvailable: 'Es ist nichts zur Auswahl verfügbar.',
  empty: 'Eine Zahl oder einen Bereich eingeben.',
  invalid: 'Einträge mit Kommas trennen und Bereiche mit Bindestrich angeben.',
  outOfRange: (count) => `Zahlen von 1 bis ${number(count)} verwenden.`,
  reversed: (start, end) => `${end}–${start} statt ${start}–${end} verwenden.`,
};
