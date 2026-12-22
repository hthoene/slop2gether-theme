import type { ComponentTexts } from '../../component-texts.js';
import { counted, number } from './text.js';

export const MediaBrowser: ComponentTexts['MediaBrowser'] = {
  label: 'Projektmedien',
  search: 'Dateien und Metadaten suchen',
  clear: 'Suche leeren',
  view: 'Medienansicht',
  grid: 'Raster',
  list: 'Liste',
  select: 'Sichtbare auswählen',
  name: 'Datei',
  format: 'Format',
  details: 'Details',
  duration: 'Dauer',
  empty: 'Keine Projektdateien',
  noMatches: 'Keine Treffer. Anderen Namen oder anderes Format versuchen.',
  summary: (visible, selected, hidden) => {
    const files = counted(visible, 'Datei', 'Dateien');
    const outside = hidden ? ` (${number(hidden)} ausgeblendet)` : '';
    return `${files} · ${number(selected)} ausgewählt${outside}`;
  },
};
