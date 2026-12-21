import { useState } from 'react';
import { DateField, FormField, Switch } from '@slop2gether/react';
import { isCalendarDate } from '@slop2gether/theme/components/date-field.mjs';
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

function DateFieldDemo() {
  const { german, control, options } = useDatePickerLanguage();
  const weeks = useDatePickerWeeks();
  const [date, setDate] = useState('2027-06-11');
  const [limited, setLimited] = useState(false);
  const [excludeClosed, setExcludeClosed] = useState(true);
  const format = limited
    ? 'June 1–30, 2027 (YYYY-MM-DD).'
    : 'Type YYYY-MM-DD or open the calendar.';
  let error = null;
  if (isCalendarDate(date)) {
    if (limited && !date.startsWith('2027-06-'))
      error = 'Choose a date in June 2027 or turn off the limit.';
    else if (excludeClosed && isClosed(date))
      error = 'This date is unavailable. Choose another weekday.';
  }

  return (
    <div className="field-demo">
      {weeks.control}
      {control}
      <span>
        <span aria-hidden="true">━ </span>
        Scheduled event
      </span>
      <FormField
        label={german ? <span lang="de">Besuchsdatum</span> : 'Visit date'}
        hint={excludeClosed ? `${format} Closed on weekends and June 16, 2027.` : format}
        error={error}
      >
        <DateField
          {...weeks.options}
          {...options}
          pickerLabel={german ? 'Kalender für Besuchsdatum öffnen' : undefined}
          name="visit"
          clearLabel="Clear date"
          presets={visitDates}
          showEventList
          dayMarker={german ? germanVisitEvent : visitEvent}
          isDateDisabled={excludeClosed ? isClosed : undefined}
          min={limited ? '2027-06-01' : undefined}
          max={limited ? '2027-06-30' : undefined}
          value={date}
          onChange={(event) => setDate(event.currentTarget.value)}
        />
      </FormField>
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
    </div>
  );
}

export default {
  group: 'Fields',
  render: DateFieldDemo,
  icon: 'M4 5h16v16H4z M8 3v4 M16 3v4 M4 10h16 M8 14h2 M14 14h2 M8 17h2',
} satisfies Example;
