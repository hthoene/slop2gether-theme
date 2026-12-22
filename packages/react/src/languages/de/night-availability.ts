import type { ComponentTexts } from '../../component-texts.js';
import { counted, number } from './text.js';

const nights = (count: number) => counted(count, 'Nacht', 'Nächte');

export const NightAvailability: ComponentTexts['NightAvailability'] = {
  unitHeading: 'Zimmer',
  earlier: 'Frühere Nächte',
  later: 'Spätere Nächte',
  month: 'Monat',
  clear: 'Auswahl aufheben',
  chooseArrival: 'Anreisetag wählen.',
  chooseDeparture: (arrival) => `Anreise ${arrival}. Abreisetag wählen.`,
  chosenStay: (dates, count) => `${dates}, ${nights(count)}`,
  from: (price) => `Ab ${price} pro Nacht`,
  fullyTaken: 'Keine freien Nächte',
  freeUntil: (date) => `Frei bis ${date}`,
  minNights: (count) => `Mindestens ${nights(count)}`,
  minMark: (count) => `${number(count)}+`,
  choose: 'Wählen',
  chosen: 'Gewählt',
  chooseTotal: (unit, price) => `${unit}, insgesamt ${price}`,
  chooseNearest: (unit, dates, price) =>
    `Nächster freier Zeitraum für ${unit}: ${dates}, insgesamt ${price}`,
  noneNearby: 'In der Nähe nichts frei',
  takenOn: (date) => `Belegt am ${date}`,
  closedOn: (date) => `Nicht buchbar am ${date}`,
  tooShort: (count, date) => `Ab ${date} mindestens ${nights(count)}`,
  tooLong: (count, date) => `Ab ${date} höchstens ${nights(count)}`,
  noArrivalOn: (date) => `Keine Anreise am ${date}`,
  noDepartureOn: (date) => `Keine Abreise am ${date}`,
  free: 'Frei',
  taken: 'Belegt',
  closed: 'Nicht buchbar',
  arrivalOnly: 'Ab diesem Tag frei, nur Anreise',
  departureOnly: 'Ab diesem Tag belegt, nur Abreise',
  noArrivalDay: 'Keine Anreise',
  noDepartureDay: 'Keine Abreise',
  keyTaken: 'Belegt',
  keyChangeover: 'Schräge Enden: An- oder Abreise an diesem Tag',
  keyMinNights: 'Mindestzahl an Nächten bei Anreise an diesem Tag',
};
