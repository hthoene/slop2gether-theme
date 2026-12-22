import type { ComponentTexts } from '../../component-texts.js';
import { counted, number } from './text.js';

export const PathEditor: ComponentTexts['PathEditor'] = {
  label: 'Pfadpunkte',
  editInstructions:
    'Die Pfeiltasten verschieben die ausgewählten Punkte, mit der Umschalttaste in größeren ' +
    'Schritten. Bild auf und Bild ab wählen einen anderen Punkt, mit der Umschalttaste zusätzlich. ' +
    'S macht die Punkte glatt, C macht sie zu Ecken, Entf entfernt sie.',
  penInstructions:
    'Klicken setzt eine Ecke, Ziehen eine Kurve. Mit der Tastatur das Fadenkreuz mit den ' +
    'Pfeiltasten bewegen und die Eingabetaste drücken. Die Rücktaste entfernt den letzten Punkt, ' +
    'Esc beendet den Pfad.',
  drawingArea: 'Zeichenfläche',
  corner: (index, total, x, y) =>
    `Punkt ${number(index)} von ${number(total)}, Ecke, X ${x}, Y ${y}`,
  smooth: (index, total, x, y) =>
    `Punkt ${number(index)} von ${number(total)}, glatt, X ${x}, Y ${y}`,
  handleBefore: (index, x, y) => `Anfasser vor Punkt ${number(index)}, X ${x}, Y ${y}`,
  handleAfter: (index, x, y) => `Anfasser nach Punkt ${number(index)}, X ${x}, Y ${y}`,
  position: (x, y) => `X ${x}, Y ${y}`,
  selected: (count) => `${counted(count, 'Punkt', 'Punkte')} ausgewählt`,
  added: (count, x, y) => `Punkt ${number(count)} bei X ${x}, Y ${y} hinzugefügt`,
  inserted: 'Punkt im Umriss hinzugefügt',
  removed: (count) => `Noch ${counted(count, 'Punkt', 'Punkte')}`,
  closed: 'Pfad geschlossen',
  madeCorner: 'In Ecke umgewandelt',
  madeSmooth: 'In glatten Punkt umgewandelt',
};
