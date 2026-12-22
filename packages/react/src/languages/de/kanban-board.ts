import type { ComponentTexts } from '../../component-texts.js';
import { number } from './text.js';

export const KanbanBoard: ComponentTexts['KanbanBoard'] = {
  empty: 'Keine Karten',
  add: 'Karte hinzufügen',
  edit: (card) => `${card.title} bearbeiten`,
  up: 'Nach oben',
  down: 'Nach unten',
  menu: (card) => `${card.title} verschieben`,
  destination: (column) => `Nach „${column.title}“ verschieben`,
  moved: (card, column, position) =>
    `${card.title} nach „${column.title}“ verschoben, ` +
    `Position ${number(position)} von ${number(column.cards.length)}.`,
};
