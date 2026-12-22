import type { ComponentTexts } from '../../component-texts.js';

export const ColorField: ComponentTexts['ColorField'] = {
  pickerLabel: 'Farbe wählen',
  channelLabels: ['Rot', 'Grün', 'Blau'],
  doneLabel: 'Fertig',
  hint: 'Farbe auswählen oder als #RGB oder #RRGGBB eingeben.',
  formatError: 'Mit # und drei oder sechs Stellen eingeben (0–9, A–F).',
};
