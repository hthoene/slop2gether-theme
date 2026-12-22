import type { ComponentTexts } from '../../component-texts.js';
import { number } from './text.js';

export const CanvasGuides: ComponentTexts['CanvasGuides'] = {
  horizontal: 'Horizontale Hilfslinie',
  vertical: 'Vertikale Hilfslinie',
  add: 'Hinzufügen',
  addGuide: (_add, guide) => `${guide} hinzufügen`,
  remove: 'Entfernen',
  removeGuide: (_remove, guide, position) => `${guide} entfernen (${number(position)} px)`,
  position: (guide, axis) => `${guide} (${axis}, px)`,
};
