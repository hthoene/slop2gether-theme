import type { ComponentTexts } from '../../component-texts.js';

export const DockablePanels: ComponentTexts['DockablePanels'] = {
  left: 'Links',
  right: 'Rechts',
  bottom: 'Unten',
  panels: 'Bereiche',
  reset: 'Anordnung zurücksetzen',
  position: 'Andockposition',
  actions: (name) => `${name} anordnen`,
  hide: (name) => `${name} ausblenden`,
};
