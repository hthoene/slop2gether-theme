import { useState } from 'react';
import { Calendar, SegmentedControl } from '@slop2gether/react';
import { localCalendarDate } from '@slop2gether/theme/components/calendar.mjs';
import type { Example } from './gallery';

function CalendarDemo() {
  const today = localCalendarDate();
  const [date, setDate] = useState(today.slice(0, 8) + (today.endsWith('-16') ? '17' : '16'));
  const [locale, setLocale] = useState('en-US');
  const label =
    locale === 'ar-EG' ? 'موعد الزيارة' : locale === 'de-DE' ? 'Besuchstag' : 'Visit date';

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
      <Calendar
        label={label}
        value={date}
        onValueChange={setDate}
        locale={locale}
        dir={locale === 'ar-EG' ? 'rtl' : 'ltr'}
        isDateDisabled={(day) => day !== today && ['05', '12', '19', '26'].includes(day.slice(-2))}
      />
      <div className="row">
        <span lang={locale}>{label}</span>
        <output lang={locale} dir="auto">
          {new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' }).format(
            new Date(date),
          )}
        </output>
      </div>
    </div>
  );
}

export default {
  group: 'Fields',
  render: CalendarDemo,
  icon: 'M4 5h16v16H4z M8 3v4 M16 3v4 M4 10h16 M9 15l2 2 4-4',
} satisfies Example;
