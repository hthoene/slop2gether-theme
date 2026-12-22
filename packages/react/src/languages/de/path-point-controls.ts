import type { ComponentTexts } from '../../component-texts.js';
import { counted, number } from './text.js';

export const PathPointControls: ComponentTexts['PathPointControls'] = {
  label: 'Punkteigenschaften',
  previous: 'Vorheriger Punkt',
  next: 'Nächster Punkt',
  point: (index, total) => `Punkt ${number(index)} von ${number(total)}`,
  selected: (count) => `${counted(count, 'Punkt', 'Punkte')} ausgewählt`,
  total: (count) => counted(count, 'Punkt', 'Punkte'),
  x: 'X',
  y: 'Y',
  handleBeforeX: 'Anfasser davor X',
  handleBeforeY: 'Anfasser davor Y',
  handleAfterX: 'Anfasser danach X',
  handleAfterY: 'Anfasser danach Y',
  mixed: 'Gemischt',
  corner: 'Ecke',
  smooth: 'Glatt',
  add: 'Danach einfügen',
  remove: 'Löschen',
  open: 'Hier öffnen',
  close: 'Pfad schließen',
  stepBack: 'Punkt zurücknehmen',
  finish: 'Pfad beenden',
};
