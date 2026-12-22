import type { ComponentTexts } from '../../component-texts.js';
import { number } from './text.js';

export const ChangeProposal: ComponentTexts['ChangeProposal'] = {
  open: (count, total) =>
    count ? `${number(count)} von ${number(total)} offen` : `Alle ${number(total)} entschieden`,
  before: 'Vorher',
  after: 'Nachher',
  adds: 'Neuer Eintrag',
  removes: 'Eintrag entfernt',
  accept: 'Annehmen',
  reject: 'Ablehnen',
  undo: 'Rückgängig',
  accepted: 'Angenommen',
  rejected: 'Abgelehnt',
  acceptRest: (count) => `Übrige ${number(count)} annehmen`,
  rejectRest: (count) => `Übrige ${number(count)} ablehnen`,
};
