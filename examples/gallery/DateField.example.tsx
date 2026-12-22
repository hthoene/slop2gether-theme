import { useState } from 'react';
import { DateField, FormField, Switch, useDateLimits } from '@slop2gether/react';
import { useDatePickerLanguage } from './date-picker-language';
import { useDatePickerWeeks } from './date-picker-weeks';
import type { Example } from './gallery';

const visitDates = [
  {
    label: 'Tour · Jun 11',
    date: '2027-06-11',
    event: 'Campus tour',
    germanEvent: 'Campusführung',
  },
  {
    label: 'Talk · Jun 16',
    date: '2027-06-16',
    event: 'Guest lecture',
    germanEvent: 'Gastvortrag',
  },
  { label: 'Lab · Jun 24', date: '2027-06-24', event: 'Open lab', germanEvent: 'Offenes Labor' },
  { label: 'Fair · Jul 1', date: '2027-07-01', event: 'Summer fair', germanEvent: 'Sommerfest' },
];

const germanVisits = visitDates.map(({ date, germanEvent }) => ({
  date,
  label: `${germanEvent} · ${date.slice(8)}.${date.slice(5, 7)}.`,
}));

function germanVisitEvent(date: string) {
  return visitDates.find((visit) => visit.date === date)?.germanEvent;
}

function visitEvent(date: string) {
  return visitDates.find((visit) => visit.date === date)?.event;
}

function isClosed(date: string) {
  const day = new Date(date).getUTCDay();
  return day === 0 || day === 6 || date === '2027-06-16';
}

function closureReason(date: string) {
  return date === '2027-06-16' ? 'Campus closed for maintenance' : 'Closed on weekends';
}

function germanClosureReason(date: string) {
  return date === '2027-06-16' ? 'Wegen Wartung geschlossen' : 'Am Wochenende geschlossen';
}

function DateFieldDemo() {
  const { german, control, format, options } = useDatePickerLanguage();
  const weeks = useDatePickerWeeks();
  const [date, setDate] = useState('2027-06-11');
  const [locked, setLocked] = useState(false);
  const [limited, setLimited] = useState(false);
  const [excludeClosed, setExcludeClosed] = useState(true);
  const [alternate, setAlternate] = useState(false);
  const limits = {
    min: limited || alternate ? '2027-06-01' : undefined,
    max: limited ? '2027-06-30' : undefined,
    step: alternate ? 2 : undefined,
  };
  const isDateDisabled = excludeClosed ? isClosed : undefined;
  const reason = german ? germanClosureReason : closureReason;
  const { lang, validationMessages } = options;
  const { error } = useDateLimits({
    ...limits,
    lang,
    validationMessages,
    isDateDisabled,
    disabledReason: reason,
  });
  const presets = (german ? germanVisits : visitDates).map(({ label, date }) => {
    let disabledReason;
    if (limits.max && date > limits.max) {
      disabledReason = german ? 'Nur im Juni' : 'June only';
    } else if (isDateDisabled?.(date)) {
      disabledReason = german ? 'Geschlossen' : 'Campus closed';
    } else if (alternate) {
      disabledReason = german ? 'Nur jeden zweiten Tag' : 'Every other day only';
    }
    return { label, date, disabledReason };
  });
  const period = german
    ? `1.–30. Juni 2027 (${format.label}).`
    : `June 1–30, 2027 (${format.label}).`;
  const prompt = german
    ? `${format.label} eingeben oder den Kalender öffnen.`
    : `Type ${format.label} or open the calendar.`;
  const entry = limited ? period : prompt;
  const closedDay = format.show('2027-06-16');
  const lockedHint = german
    ? 'Das gesperrte Datum lässt sich markieren und kopieren.'
    : 'You can select and copy the locked date.';
  const closed = german
    ? `Gib ${closedDay} ein, um den Sperrgrund zu sehen.`
    : `Type ${closedDay} to see why it is unavailable.`;

  return (
    <div className="field-demo">
      {weeks.control}
      {control}
      <span>
        <span aria-hidden="true">━ </span>
        Scheduled event
      </span>
      <FormField
        lang={options.lang}
        label={german ? 'Besuchsdatum' : 'Visit date'}
        hint={locked ? lockedHint : excludeClosed ? `${entry} ${closed}` : entry}
        error={error(date)}
      >
        <DateField
          {...weeks.options}
          {...options}
          pickerLabel={german ? 'Kalender für Besuchsdatum öffnen' : undefined}
          name="visit"
          aria-disabled={locked}
          clearLabel={german ? 'Datum löschen' : 'Clear date'}
          presets={presets}
          showEventList
          dayMarker={german ? germanVisitEvent : visitEvent}
          {...limits}
          isDateDisabled={isDateDisabled}
          disabledReason={reason}
          value={date}
          onChange={(event) => setDate(event.currentTarget.value)}
        />
      </FormField>
      <label className="row">
        Disable but keep focusable
        <Switch checked={locked} onChange={(event) => setLocked(event.currentTarget.checked)} />
      </label>
      <label className="row">
        Exclude closed days
        <Switch
          checked={excludeClosed}
          onChange={(event) => setExcludeClosed(event.currentTarget.checked)}
        />
      </label>
      <label className="row">
        Limit dates
        <Switch checked={limited} onChange={(event) => setLimited(event.currentTarget.checked)} />
      </label>
      <label className="row">
        Every other day from June 1, 2027
        <Switch
          checked={alternate}
          onChange={(event) => setAlternate(event.currentTarget.checked)}
        />
      </label>
    </div>
  );
}

export default {
  group: 'Fields',
  render: DateFieldDemo,
  icon: 'M4 5h16v16H4z M8 3v4 M16 3v4 M4 10h16 M8 14h2 M14 14h2 M8 17h2',
} satisfies Example;
