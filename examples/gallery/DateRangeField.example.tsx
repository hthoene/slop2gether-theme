import { useState } from 'react';
import { Button, DateRangeField, Switch, useDateLimits } from '@slop2gether/react';
import { useDatePickerLanguage } from './date-picker-language';
import { useDatePickerWeeks } from './date-picker-weeks';
import { ChoiceForm } from './choices';
import type { Example } from './gallery';

function hasMeeting(date: string) {
  return new Date(date).getUTCDay() === 5;
}

const englishRange = {
  legend: 'Reporting period through June 30, 2027',
  hint: 'The count includes both dates and any weekends in between.',
  clearLabel: 'Clear dates',
  dayCount: true,
  disabledReason: () => 'Start and end on weekdays only',
  weekendReason: () => 'Choose a period without weekends.',
  dayMarker: (date: string) => (hasMeeting(date) ? 'Team meeting' : undefined),
};

const germanRange = {
  legend: 'Berichtszeitraum bis 30. Juni 2027',
  hint: 'Die Dauer umfasst beide Daten und alle Wochenenden dazwischen.',
  startLabel: 'Anfangsdatum',
  endLabel: 'Enddatum',
  startPickerLabel: 'Kalender für Anfangsdatum öffnen',
  endPickerLabel: 'Kalender für Enddatum öffnen',
  clearLabel: 'Zeitraum löschen',
  dayCount: (days: number, preview: boolean) =>
    `${preview ? 'Vorschau · ' : ''}${days} ${days === 1 ? 'Kalendertag' : 'Kalendertage'}`,
  orderError: 'Das Enddatum darf nicht vor dem Anfangsdatum liegen.',
  minDaysError: 'Wähle mindestens 3 Kalendertage.',
  maxDaysError: 'Wähle höchstens 7 Kalendertage.',
  disabledReason: () => 'Beginn und Ende nur an Wochentagen',
  weekendReason: () => 'Wähle einen Zeitraum ohne Wochenende.',
  dayMarker: (date: string) => (hasMeeting(date) ? 'Teambesprechung' : undefined),
};

function isWeekend(date: string) {
  return [0, 6].includes(new Date(date).getUTCDay());
}

function DateRangeFieldDemo() {
  const { german, control, format, options } = useDatePickerLanguage();
  const weeks = useDatePickerWeeks();
  const [range, setRange] = useState({ start: '2027-06-11', end: '' });
  const [weekdaysOnly, setWeekdaysOnly] = useState(true);
  const [checkInterior, setCheckInterior] = useState(false);
  const [minimum, setMinimum] = useState(true);
  const [limited, setLimited] = useState(true);
  const max = '2027-06-30';
  const weekend = german ? 'Mit Wochenende' : 'Includes a weekend';
  const maxDaysReason = german ? 'Höchstens 7 Tage' : 'Maximum 7 days';
  const isDateDisabled = weekdaysOnly ? isWeekend : undefined;
  const { error } = useDateLimits({ max, isDateDisabled });

  const { weekendReason, disabledReason, ...labels } = german ? germanRange : englishRange;
  function disabledDateError(date: string, reason?: string, preview = false) {
    const day = new Date(date).toLocaleDateString(options.lang, {
      dateStyle: preview ? 'medium' : 'full',
      timeZone: 'UTC',
    });
    if (preview && reason) return `${day} · ${reason}`;
    const message = german ? `${day} ist gesperrt.` : `${day} is unavailable.`;
    return reason ? `${message} ${reason}` : message;
  }

  const emptyHint = german
    ? 'Prüfe im Kalender des leeren Felds mit Maus oder Pfeiltasten die Dauer und ihre Grenzen.'
    : 'Hover or use arrow keys in the empty field’s calendar to check the day count and limits.';
  const saturday = format.show('2027-06-12');
  const endpointHint = german
    ? `Gib ${saturday} in eines der Felder ein, um den Sperrgrund zu sehen.`
    : `Type ${saturday} in either field to see why it is unavailable.`;
  const interiorHint = german
    ? 'Bei Beginn am 11. Juni zeige auf den 14. Juni oder gehe mit den Pfeiltasten dorthin.'
    : 'With June 11 as the start, hover over or focus June 14 in the end calendar.';
  const conflictHint = german
    ? 'Die Vorschau nennt den ersten gesperrten Zwischentag.'
    : 'The preview identifies the first unavailable day in the range.';
  const hasOneDate =
    Boolean(range.start) !== Boolean(range.end) && !error(range.start || range.end);
  const previewHint = weekdaysOnly && checkInterior ? conflictHint : emptyHint;
  const lockedHint = german
    ? 'Du kannst die gesperrten Datumswerte markieren und kopieren.'
    : 'You can select and copy the locked dates.';

  const presets = [
    {
      label: german ? '31. Mai–4. Juni' : 'May 31–Jun 4',
      start: '2027-05-31',
      end: '2027-06-04',
    },
    {
      label: german ? 'Fr–Mo' : 'Fri–Mon',
      start: '2027-06-11',
      end: '2027-06-14',
      disabledReason: weekend,
    },
    {
      label: german ? 'Sa–Mo' : 'Sat–Mon',
      start: '2027-06-12',
      end: '2027-06-14',
      disabledReason: german ? 'Start am Samstag' : 'Starts on Saturday',
    },
    {
      label: german ? 'Fr–Do' : 'Fri–Thu',
      start: '2027-06-11',
      end: '2027-06-17',
      disabledReason: weekend,
    },
    {
      label: german ? 'Mo–Di' : 'Mon–Tue',
      start: '2027-06-14',
      end: '2027-06-15',
      disabledReason: german ? 'Mindestens 3 Tage' : 'Minimum 3 days',
    },
    { label: german ? 'Mo–Fr' : 'Mon–Fri', start: '2027-06-14', end: '2027-06-18' },
    {
      label: german ? 'Mo–So' : 'Mon–Sun',
      start: '2027-06-14',
      end: '2027-06-20',
      disabledReason: german ? 'Ende am Sonntag' : 'Ends on Sunday',
    },
    {
      label: german ? 'Ganzer Monat' : 'Full month',
      start: '2027-06-01',
      end: '2027-06-30',
      disabledReason: limited ? maxDaysReason : weekend,
    },
  ];

  return (
    <div className="field-demo">
      {weeks.control}
      {control}
      <span>
        <span aria-hidden="true">━ </span>
        {german ? <span lang="de">Teambesprechung</span> : 'Team meeting'}
      </span>
      <div className="row">
        <label className="row">
          Start and end on weekdays
          <Switch
            checked={weekdaysOnly}
            onChange={(event) => setWeekdaysOnly(event.currentTarget.checked)}
          />
        </label>
        <label className="row">
          Check days in between
          <Switch
            checked={checkInterior}
            disabled={!weekdaysOnly}
            onChange={(event) => setCheckInterior(event.currentTarget.checked)}
          />
        </label>
        <label className="row">
          Require at least 3 days
          <Switch checked={minimum} onChange={(event) => setMinimum(event.currentTarget.checked)} />
        </label>
        <label className="row">
          Limit to 7 days
          <Switch checked={limited} onChange={(event) => setLimited(event.currentTarget.checked)} />
        </label>
      </div>
      <ChoiceForm label="Date range mode" showAriaDisabled>
        {(readOnly, ariaDisabled) => (
          <>
            {weekdaysOnly && !readOnly && !ariaDisabled && (
              <span lang={options.lang}>{checkInterior ? interiorHint : endpointHint}</span>
            )}
            <DateRangeField
              readOnly={readOnly}
              aria-disabled={ariaDisabled}
              {...weeks.options}
              {...options}
              {...labels}
              hint={readOnly || ariaDisabled ? lockedHint : hasOneDate ? previewHint : labels.hint}
              showEventList
              max={max}
              previewDayLimits
              minDays={minimum ? 3 : undefined}
              maxDays={limited ? 7 : undefined}
              isDateDisabled={isDateDisabled}
              checkInteriorDates={checkInterior}
              disabledReason={checkInterior ? weekendReason : disabledReason}
              disabledDateError={(date, reason) => disabledDateError(date, reason)}
              rangeConflict={(date, reason) => disabledDateError(date, reason, true)}
              presets={presets}
              startName="from"
              endName="to"
              value={range}
              onValueChange={setRange}
            />
            <Button
              disabled={readOnly || ariaDisabled}
              onClick={() => setRange({ start: range.end, end: range.start })}
            >
              Swap dates
            </Button>
          </>
        )}
      </ChoiceForm>
    </div>
  );
}

export default {
  group: 'Fields',
  render: DateRangeFieldDemo,
  icon: 'M4 5h16v16H4z M8 3v4 M16 3v4 M4 10h16 M8 16h8 M8 14v4 M16 14v4',
} satisfies Example;
