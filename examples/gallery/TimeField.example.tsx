import { useState } from 'react';
import { FormField, Switch, TimeField } from '@slop2gether/react';
import { getTimeError } from '@slop2gether/theme/components/time-field.mjs';
import type { Example } from './gallery';
import { useTimePickerLanguage } from './time-picker-language';

const limits = {
  disabledTimes: ['11:15', '12:00-13:00'],
  min: '09:00',
  max: '17:00',
  step: 900,
};

const reasons: Record<string, { booked: string; lunch: string }> = {
  en: { booked: 'Already booked', lunch: 'Lunch break' },
  de: { booked: 'Bereits gebucht', lunch: 'Mittagspause' },
  ar: { booked: 'محجوز مسبقًا', lunch: 'استراحة الغداء' },
};

function TimeFieldDemo() {
  const picker = useTimePickerLanguage();
  const { booked, lunch } = reasons[picker.pickerLabels?.lang ?? 'en'];
  const [locked, setLocked] = useState(false);
  const [time, setTime] = useState('11:30');
  const disabledReason = (block: string) =>
    block === '11:15' ? `11:15 · ${booked}` : `12:00–13:00 · ${lunch}`;
  const error = time
    ? getTimeError(time, { ...limits, disabledReason }, picker.validationMessages)
    : (picker.requiredError ?? 'Enter a complete time.');
  return (
    <div className="field-demo">
      {picker.control}
      <FormField
        label="Appointment time (required)"
        hint={
          locked
            ? 'Time locked. You can still focus the field and copy the time.'
            : 'Use 09:00–17:00 in 15-minute steps. Type 11:15 to see why it is unavailable.'
        }
        error={error}
      >
        <TimeField
          name="appointment"
          aria-disabled={locked}
          pickerLabels={picker.pickerLabels}
          pickerLabel={picker.pickerLabel}
          validationMessages={picker.validationMessages}
          disabledReason={disabledReason}
          value={time}
          onChange={(event) => setTime(event.currentTarget.value)}
          clearLabel="Clear time"
          presets={[
            { label: 'Opening · 09:00', value: '09:00' },
            { label: 'Morning · 11:15', value: '11:15', disabledReason: booked },
            { label: 'Morning · 11:30', value: '11:30' },
            { label: 'Midday · 12:30', value: '12:30', disabledReason: lunch },
            { label: 'Afternoon · 14:00', value: '14:00' },
          ]}
          {...limits}
          required
        />
      </FormField>
      <label className="row">
        Lock appointment time
        <Switch checked={locked} onChange={(event) => setLocked(event.currentTarget.checked)} />
      </label>
    </div>
  );
}

export default {
  group: 'Fields',
  render: TimeFieldDemo,
  icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18 M12 7v5l4 2',
} satisfies Example;
