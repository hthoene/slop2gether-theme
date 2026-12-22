import type { ComponentTexts } from '../../component-texts.js';
import { number } from './text.js';

export const Pagination: ComponentTexts['Pagination'] = {
  first: 'Erste Seite',
  previous: 'Vorherige Seite',
  next: 'Nächste Seite',
  last: 'Letzte Seite',
  page: 'Seitenzahl, mit der Eingabetaste öffnen',
  pageSize: 'Einträge pro Seite',
  pageLabel: (page) => `Seite ${number(page)}`,
  rangeError: (pageCount) => `Eine ganze Zahl von 1 bis ${number(pageCount)} eingeben.`,
};
