import type { ComponentTexts } from '../../component-texts.js';
import { number } from './text.js';

export const ReorderableList: ComponentTexts['ReorderableList'] = {
  boundaryLabel: (item, boundary) =>
    `${item.label} ganz nach ${boundary === 'top' ? 'oben' : 'unten'} verschieben`,
  moveLabel: (item, direction) =>
    `${item.label} nach ${direction === 'up' ? 'oben' : 'unten'} verschieben`,
  moveMessage: (item, position, total) =>
    `${item.label} auf Position ${number(position)} von ${number(total)} verschoben.`,
  fixedLabel: 'Feste Position',
};
