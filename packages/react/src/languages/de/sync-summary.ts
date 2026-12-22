import type { ComponentTexts } from '../../component-texts.js';
import { number } from './text.js';

export const SyncSummary: ComponentTexts['SyncSummary'] = {
  label: 'Stand der Synchronisierung',
  offline: 'Offline',
  sending: 'Änderungen werden gesendet',
  waiting: 'Wartet auf das Senden',
  synced: 'Alles gesendet',
  empty: 'Es gibt nichts zu senden',
  position: (done, total) => `${number(done)} von ${number(total)}`,
  local: (count) => `${number(count)} auf diesem Gerät`,
  failed: (count) => `${number(count)} nicht gesendet`,
  conflicts: (count) => `${number(count)} zu entscheiden`,
};
