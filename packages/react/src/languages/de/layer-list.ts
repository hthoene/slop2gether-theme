import type { ComponentTexts } from '../../component-texts.js';
import { number } from './text.js';

export const LayerList: ComponentTexts['LayerList'] = {
  visible: 'Sichtbar',
  locked: 'Gesperrt',
  expand: 'Inhalt',
  multiple: 'Mehrfachauswahl',
  up: 'Nach oben',
  down: 'Nach unten',
  group: 'Gruppieren',
  ungroup: 'Gruppierung aufheben',
  position: (label, index, total) => `${label}, Position ${number(index)} von ${number(total)}`,
};
