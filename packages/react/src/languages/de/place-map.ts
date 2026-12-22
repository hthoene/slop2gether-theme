import type { ComponentTexts } from '../../component-texts.js';
import { counted, number } from './text.js';

const places = (count: number) => counted(count, 'Ort', 'Orte');

export const PlaceMap: ComponentTexts['PlaceMap'] = {
  marker: (name, category) => (category ? `${name}, ${category}` : name),
  group: (names) => `${places(names.length)} anzeigen: ${names.join(', ')}`,
  more: (name, others) => `${name} +${number(others)}`,
  search: 'Orte suchen',
  categories: 'Kategorie',
  all: 'Alle',
  list: 'Orte',
  count: places,
  openList: (count) =>
    count === 1 ? 'Ort als Liste anzeigen' : `Alle ${places(count)} als Liste anzeigen`,
  empty: 'Keine Orte gefunden',
  emptyHint: (query, category) => {
    if (!query && !category) return 'Kein Ort passt zu den aktuellen Filtern';
    const match = query ? `Kein Treffer für „${query}“` : 'Kein Treffer';
    return category ? `${match} in der Kategorie „${category}“` : match;
  },
  reset: 'Alle Orte anzeigen',
  gesture: 'Karte mit zwei Fingern bewegen.',
  sheet: {},
  canvas: { fit: 'Ganze Karte' },
};
