import type { ComponentTexts } from '../../component-texts.js';

export const AudioAttachment: ComponentTexts['AudioAttachment'] = {
  playLabel: (label) => `${label} wiedergeben`,
  pauseLabel: (label) => `${label} anhalten`,
  seekLabel: (label) => `Position in ${label}`,
  errorLabel:
    'Die Audiodatei lässt sich nicht wiedergeben. Andere Datei oder anderes Format wählen.',
};
