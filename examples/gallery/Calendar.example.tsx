import { useState } from 'react';
import {
  Calendar,
  SegmentedControl,
  SettingRow,
  Switch,
  type CalendarProps,
} from '@slop2gether/react';
import { localCalendarDate } from '@slop2gether/theme/components/calendar.mjs';
import type { Example } from './gallery';

function calendarActions(locale: string) {
  if (locale === 'ar-EG') return { todayLabel: 'اليوم', clearLabel: 'مسح التحديد' };
  if (locale === 'de-DE') return { todayLabel: 'Heute', clearLabel: 'Auswahl löschen' };
  return { todayLabel: 'Today', clearLabel: 'Clear selection' };
}

function CalendarDemo() {
  const [mode, setMode] = useState('range');
  const [locale, setLocale] = useState('en-US');
  const [showWeekNumbers, setShowWeekNumbers] = useState(false);
  const [readOnly, setReadOnly] = useState(false);
  const [disabled, setDisabled] = useState(false);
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
      <label className="row">
        ISO weeks (Monday start)
        <Switch
          checked={showWeekNumbers}
          onChange={(event) => setShowWeekNumbers(event.currentTarget.checked)}
        />
      </label>
      <label className="row">
        Read-only selection
        <Switch checked={readOnly} onChange={(event) => setReadOnly(event.currentTarget.checked)} />
      </label>
      <label className="row">
        Disable selection
        <Switch checked={disabled} onChange={(event) => setDisabled(event.currentTarget.checked)} />
      </label>
      <VisitCalendar
        aria-disabled={disabled}
        mode={mode}
        readOnly={readOnly}
        {...calendarActions(locale)}
        locale={locale}
        dir={locale === 'ar-EG' ? 'rtl' : 'ltr'}
        showWeekNumbers={showWeekNumbers}
        weekStartsOn={showWeekNumbers ? 1 : undefined}
      />
    </div>
  );
}

type VisitProps = Pick<
  CalendarProps,
  'locale' | 'dir' | 'weekStartsOn' | 'showWeekNumbers' | 'todayLabel' | 'clearLabel' | 'readOnly'
> & {
  'aria-disabled': boolean;
  mode: string;
};

function localizedDayCount(locale?: string) {
  if (locale === 'en-US') return true;
  const format = new Intl.NumberFormat(locale, { style: 'unit', unit: 'day', unitDisplay: 'long' });
  const label = locale === 'ar-EG' ? 'معاينة' : 'Vorschau';
  return (days: number, preview: boolean) =>
    preview ? `${label} · ${format.format(days)}` : format.format(days);
}

function dayLimitMessages(locale?: string) {
  if (locale === 'de-DE') {
    return {
      minDaysError: 'Wähle mindestens 3 Kalendertage.',
      maxDaysError: 'Wähle höchstens 7 Kalendertage.',
    };
  }
  if (locale === 'ar-EG') {
    return { minDaysError: 'اختر ٣ أيام على الأقل.', maxDaysError: 'اختر ٧ أيام على الأكثر.' };
  }
}

function VisitCalendar({ mode, ...calendar }: VisitProps) {
  const { locale, dir } = calendar;
  const locked = calendar.readOnly || calendar['aria-disabled'];
  const today = localCalendarDate();
  const [date, setDate] = useState(today.slice(0, 8) + (today.endsWith('-16') ? '17' : '16'));
  const [limited, setLimited] = useState(false);
  const [range, setRange] = useState({ start: '2027-06-09', end: '' });
  const format = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' });
  const events =
    locale === 'ar-EG'
      ? ['جولة في الموقع', 'اجتماع الفريق', 'ورشة التصميم', 'مراجعة المشروع', 'عرض توضيحي']
      : locale === 'de-DE'
        ? ['Rundgang', 'Teambesprechung', 'Designworkshop', 'Projektbesprechung', 'Produktdemo']
        : ['Site tour', 'Team meeting', 'Design workshop', 'Project review', 'Product demo'];
  function disabledReason(day: string) {
    const full = day.endsWith('-12') || day.endsWith('-26');
    if (locale === 'ar-EG') return full ? 'اكتمل الحجز' : 'المبنى مغلق للصيانة';
    if (locale === 'de-DE') return full ? 'Ausgebucht' : 'Wegen Wartungsarbeiten geschlossen';
    return full ? 'Fully booked' : 'Closed for maintenance';
  }

  function rangeConflict(day: string, reason?: string) {
    const date = format.format(new Date(day));
    const message =
      locale === 'ar-EG'
        ? `التاريخ غير متاح في الفترة: ${date}`
        : locale === 'de-DE'
          ? `Zeitraum gesperrt am ${date}`
          : `Range blocked on ${date}`;
    return reason ? `${message} · ${reason}` : message;
  }

  function dayMarker(day: string) {
    if (day === '2027-06-22') return events[1];
    const index = ['03', '09', '14', '16', '24'].indexOf(day.slice(-2));
    return events[index] ?? (day === today ? events[1] : undefined);
  }

  const period =
    locale === 'ar-EG' ? 'فترة الزيارة' : locale === 'de-DE' ? 'Zeitraum' : 'Visit dates';
  const prompt =
    locale === 'ar-EG' ? 'اختر النهاية' : locale === 'de-DE' ? 'Ende wählen' : 'Choose end';
  const empty =
    locale === 'ar-EG' ? 'لا يوجد تحديد' : locale === 'de-DE' ? 'Keine Auswahl' : 'No selection';
  const label =
    locale === 'ar-EG' ? 'موعد الزيارة' : locale === 'de-DE' ? 'Besuchstag' : 'Visit date';

  function selectionText() {
    if (mode === 'single') return date ? format.format(new Date(date)) : empty;
    if (!range.start) return empty;
    const start = new Date(range.start);
    return range.end
      ? format.formatRange(start, new Date(range.end))
      : format.format(start) + ' – ' + (locked ? '…' : prompt);
  }

  return (
    <>
      {mode === 'range' ? (
        <>
          <SettingRow
            label="Limit new ranges to 3–7 days"
            description="Both dates count. A shorter or longer choice starts a new range at the second date."
          >
            <Switch
              checked={limited}
              onChange={(event) => setLimited(event.currentTarget.checked)}
            />
          </SettingRow>
          <span>
            {locked
              ? 'Browse months and events without changing the selection.'
              : limited
                ? 'Hover over or focus an end date to check the length before selecting it.'
                : 'Hover over or focus an end date beyond June 22 or 26 to check availability.'}
          </span>
          <Calendar
            mode="range"
            label={period}
            {...calendar}
            dayCount={localizedDayCount(locale)}
            previewDayLimits
            {...dayLimitMessages(locale)}
            minDays={limited ? 3 : undefined}
            maxDays={limited ? 7 : undefined}
            showEventList
            dayMarker={dayMarker}
            disabledReason={disabledReason}
            rangeConflict={rangeConflict}
            isDateDisabled={(day) => day === '2027-06-22' || day === '2027-06-26'}
            value={range}
            onValueChange={setRange}
          />
        </>
      ) : (
        <Calendar
          label={label}
          {...calendar}
          showEventList
          dayMarker={dayMarker}
          value={date}
          onValueChange={setDate}
          disabledReason={disabledReason}
          isDateDisabled={(day) =>
            day !== today && ['05', '12', '19', '26'].includes(day.slice(-2))
          }
        />
      )}
      <div className="row" lang={locale} dir={dir}>
        <span>{mode === 'range' ? period : label}</span>
        <output>{selectionText()}</output>
      </div>
    </>
  );
}

export default {
  group: 'Fields',
  render: CalendarDemo,
  icon: 'M4 5h16v16H4z M8 3v4 M16 3v4 M4 10h16 M9 15l2 2 4-4',
} satisfies Example;
