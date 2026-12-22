import type { ComponentTexts } from '../../component-texts.js';

export const TransformControls: ComponentTexts['TransformControls'] = {
  x: 'X (px)',
  y: 'Y (px)',
  width: 'Breite (px)',
  height: 'Höhe (px)',
  angle: 'Winkel (°)',
  decrease: 'verringern',
  increase: 'erhöhen',
  group: 'Auswahl transformieren',
  hint: 'Mittelpunkt ab oben links · Gekoppelte Maße',
  adjust: (action, field) => `${field} ${action}`,
};
