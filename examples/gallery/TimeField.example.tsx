import { useState } from 'react';
import { FormField, Switch, TimeField, useTimeError } from '@slop2gether/react';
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
  const { show, lang, validationMessages } = picker;
  const { booked, lunch } = reasons[picker.pickerLabels?.lang ?? 'en'];
  const [locked, setLocked] = useState(false);
  const [time, setTime] = useState('11:30');
  const hours = `${show('09:00')}–${show('17:00')}`;
  const disabledReason = (block: string) =>
    block === '11:15'
      ? `${show('11:15')} · ${booked}`
      : `${show('12:00')}–${show('13:00')} · ${lunch}`;
  const timeError = useTimeError({ ...limits, lang, validationMessages, disabledReason });
  const error = time ? timeError(time) : (picker.requiredError ?? 'Enter a complete time.');
  return (
    <div className="field-demo">
      {picker.control}
      <FormField
        label="Appointment time (required)"
        hint={
          locked
            ? 'Time locked. You can still focus the field and copy the time.'
            : `Use ${hours} in 15-minute steps. Type ${show('11:15')} to see why it is unavailable.`
        }
        error={error}
      >
        <TimeField
          name="appointment"
          lang={lang}
          aria-disabled={locked}
          pickerLabels={picker.pickerLabels}
          pickerLabel={picker.pickerLabel}
          validationMessages={validationMessages}
          disabledReason={disabledReason}
          value={time}
          onChange={(event) => setTime(event.currentTarget.value)}
          clearLabel="Clear time"
          presets={[
            { label: `Opening · ${show('09:00')}`, value: '09:00' },
            { label: `Morning · ${show('11:15')}`, value: '11:15', disabledReason: booked },
            { label: `Morning · ${show('11:30')}`, value: '11:30' },
            { label: `Midday · ${show('12:30')}`, value: '12:30', disabledReason: lunch },
            { label: `Afternoon · ${show('14:00')}`, value: '14:00' },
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
