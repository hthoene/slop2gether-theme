import { useState } from 'react';
import { Calendar, SegmentedControl } from '@slop2gether/react';
import { localCalendarDate } from '@slop2gether/theme/components/calendar.mjs';
import type { Example } from './gallery';

function CalendarDemo() {
  const [mode, setMode] = useState('range');
  const [locale, setLocale] = useState('en-US');
  return (
    <div className="field-demo">
      <SegmentedControl
        label="Language"
        value={locale}
        onValueChange={setLocale}
        items={[
          { value: 'en-US', label: 'English' },
          { value: 'de-DE', label: 'Deutsch' },
          { value: 'ar-EG', label: 'العربية' },
        ]}
      />
      <SegmentedControl
        label="Selection"
        value={mode}
        onValueChange={setMode}
        items={[
          { value: 'single', label: 'Single date' },
          { value: 'range', label: 'Date range' },
        ]}
      />
      <VisitCalendar mode={mode} locale={locale} />
    </div>
  );
}

function VisitCalendar({ mode, locale }: { mode: string; locale: string }) {
  const today = localCalendarDate();
  const [date, setDate] = useState(today.slice(0, 8) + (today.endsWith('-16') ? '17' : '16'));
  const [range, setRange] = useState({ start: '2027-06-09', end: '2027-06-18' });
  const direction = locale === 'ar-EG' ? 'rtl' : 'ltr';
  const format = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' });
  const period =
    locale === 'ar-EG' ? 'فترة الزيارة' : locale === 'de-DE' ? 'Zeitraum' : 'Visit dates';
  const prompt =
    locale === 'ar-EG' ? 'اختر النهاية' : locale === 'de-DE' ? 'Ende wählen' : 'Choose end';
  const label =
    locale === 'ar-EG' ? 'موعد الزيارة' : locale === 'de-DE' ? 'Besuchstag' : 'Visit date';

  return (
    <>
      {mode === 'range' ? (
        <Calendar
          mode="range"
          label={period}
          locale={locale}
          dir={direction}
          value={range}
          onValueChange={setRange}
        />
      ) : (
        <Calendar
          label={label}
          locale={locale}
          dir={direction}
          value={date}
          onValueChange={setDate}
          isDateDisabled={(day) =>
            day !== today && ['05', '12', '19', '26'].includes(day.slice(-2))
          }
        />
      )}
      <div className="row" lang={locale} dir={direction}>
        <span>{mode === 'range' ? period : label}</span>
        <output>
          {mode === 'single'
            ? format.format(new Date(date))
            : range.end
              ? format.formatRange(new Date(range.start), new Date(range.end))
              : format.format(new Date(range.start)) + ' – ' + prompt}
        </output>
      </div>
    </>
  );
}

export default {
  group: 'Fields',
  render: CalendarDemo,
  icon: 'M4 5h16v16H4z M8 3v4 M16 3v4 M4 10h16 M9 15l2 2 4-4',
} satisfies Example;
