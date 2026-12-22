import type { ComponentTexts } from '../../component-texts.js';
import { number } from './text.js';

export const Basket: ComponentTexts['Basket'] = {
  subtotal: 'Artikel',
  total: 'Gesamt',
  each: (price) => `${price} pro Stück`,
  multiple: (quantity, price) => `${number(quantity)} × ${price}`,
  quantity: (item) => `Anzahl, ${item}`,
  decrease: (item) => `Anzahl verringern, ${item}`,
  increase: (item) => `Anzahl erhöhen, ${item}`,
  limit: (quantity) => `Höchstens ${number(quantity)} Stück bestellbar.`,
  remove: 'Entfernen',
  removeItem: (item) => `${item} entfernen`,
  removed: 'Entfernt',
  restore: 'Rückgängig',
  restoreItem: (item) => `Entfernen rückgängig machen: ${item}`,
};
