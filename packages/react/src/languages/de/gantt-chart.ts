import type { ComponentTexts } from '../../component-texts.js';

export const GanttChart: ComponentTexts['GanttChart'] = {
  affected: 'Betroffene Arbeiten',
  current: 'Aktueller Zeitraum',
  proposed: 'Vorgeschlagener Zeitraum',
  apply: 'Alle Änderungen übernehmen',
  blocked: 'Änderungen nicht möglich. Außerhalb des Diagramms läge der Termin',
  after: 'Nach',
  next: 'Danach',
  earliest: 'Frühestens',
  conflict: 'Konflikt',
  milestone: 'Meilenstein',
  start: 'Beginn',
  duration: 'Dauer',
  earlier: 'Einen Tag früher',
  later: 'Einen Tag später',
  shorter: 'Einen Tag kürzer',
  longer: 'Einen Tag länger',
  detail: (label, detail) => `${label}: ${detail}`,
};
