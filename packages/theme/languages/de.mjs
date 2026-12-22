const format = new Intl.NumberFormat('de');

function number(value) {
  return format.format(value);
}

export const Calendar = {
  dayCount(days, preview) {
    const count = days === 1 ? '1 Kalendertag' : `${number(days)} Kalendertage`;
    return preview ? `Vorschau · ${count}` : count;
  },
  weekHeading: 'KW',
};

export const ConsentChoices = {
  state: (allowed, total) =>
    allowed
      ? `${number(allowed)} von ${number(total)} erlaubt`
      : 'Alles Optionale ist ausgeschaltet',
};

export const DateField = {
  pickerLabel: (field) => `Kalender für „${field}“ öffnen`,
  closeLabel: 'Kalender schließen',
  invalidFormat: (format, example) =>
    `Ein gültiges Datum im Format ${format} eingeben, zum Beispiel ${example}.`,
  min: (min) => `Ein Datum ab ${min} wählen.`,
  max: (max) => `Ein Datum bis einschließlich ${max} wählen.`,
  step: (days, base) => `Ab ${base} ein Datum in Schritten von ${number(days)} Tagen wählen.`,
  unavailable: 'Dieses Datum ist nicht verfügbar. Ein anderes Datum wählen.',
};

export const FileInput = {
  clearAllLabel: 'Alle Dateien entfernen',
  duplicateHint: 'Möglicherweise doppelt',
  removeLabel: (name) => `${name} entfernen`,
  fileCountError: (count, limit) =>
    `${number(count)} Dateien ausgewählt, höchstens ${number(limit)} erlaubt. ` +
    `Noch ${number(count - limit)} entfernen.`,
};

export const Footnotes = { notes: 'Zu den Anmerkungen' };

export const LiveReport = {
  latest: (time) => `Neuester Eintrag ${time}`,
  show: (count) =>
    count === 1 ? '1 neuen Eintrag anzeigen' : `${number(count)} neue Einträge anzeigen`,
  waiting: (count) => (count === 1 ? '1 neuer Eintrag' : `${number(count)} neue Einträge`),
};

export const NumberField = {
  invalidFormat: (example) => `Eine Zahl eingeben, zum Beispiel ${example}.`,
};

export const TimeField = {
  invalidFormat: (format, example) =>
    `Eine Uhrzeit im Format ${format} eingeben, zum Beispiel ${example}.`,
  missingPeriod: (am, pm) => `Die Uhrzeit um ${am} oder ${pm} ergänzen.`,
  min: (min) => `Eine Uhrzeit ab ${min} wählen.`,
  max: (max) => `Eine Uhrzeit bis einschließlich ${max} wählen.`,
  range: (min, max) => `Eine Uhrzeit von ${min} bis ${max} wählen.`,
  step: (seconds) => `Eine Uhrzeit in Schritten von ${number(seconds)} Sekunden wählen.`,
  unavailable: 'Diese Uhrzeit ist nicht verfügbar. Eine andere Uhrzeit wählen.',
  hours: 'Stunden',
  minutes: 'Minuten',
  seconds: 'Sekunden',
  milliseconds: 'ms',
  confirm: (time) => `${time} übernehmen`,
  empty: 'Keine Uhrzeiten verfügbar.',
};

export const Transcript = {
  jump: (time) => `Zu ${time} springen`,
  search: 'Transkript durchsuchen',
  clear: 'Suche leeren',
  matches: (current, total) => `${number(current)} von ${number(total)}`,
  noMatches: 'Keine Treffer',
  previous: 'Vorheriger Treffer',
  next: 'Nächster Treffer',
  follow: 'Mitlesen',
};

export const VideoPlayer = {
  play: 'Wiedergeben',
  pause: 'Anhalten',
  replay: 'Erneut wiedergeben',
  position: 'Position',
  progress: (time, duration) => `${time} von ${duration}`,
  chapters: 'Kapitel',
  currentChapter: (chapter) => `Kapitel: ${chapter}`,
  mute: 'Ton ausschalten',
  unmute: 'Ton einschalten',
  volume: 'Lautstärke',
  silent: 'Kein Ton',
  captions: 'Untertitel',
  captionsOff: 'Aus',
  currentCaptions: (track) => `Untertitel: ${track}`,
  speed: 'Geschwindigkeit',
  currentSpeed: (speed) => `Geschwindigkeit: ${speed}`,
  pictureInPicture: 'Bild im Bild',
  enterFullscreen: 'Vollbild',
  exitFullscreen: 'Vollbild beenden',
  loading: 'Wird geladen\u00a0…',
  error: 'Dieses Video lässt sich nicht laden. Verbindung prüfen und erneut versuchen.',
  retry: 'Erneut versuchen',
};
