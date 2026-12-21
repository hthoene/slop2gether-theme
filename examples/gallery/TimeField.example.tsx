import { useState } from 'react';
import { FormField, TimeField } from '@slop2gether/react';
import type { Example } from './gallery';
import { useTimePickerLanguage } from './time-picker-language';

function timeError(input: HTMLInputElement) {
  if (input.validity.valueMissing) return 'Enter a complete time.';
  return input.validationMessage || null;
}

function TimeFieldDemo() {
  const picker = useTimePickerLanguage();
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="field-demo">
      {picker.control}
      <FormField
        label="Appointment time (required)"
        hint="Choose 09:00 to 17:00 in 15-minute steps. The 11:15 slot is booked. Lunch is from 12:00 to 13:00."
        error={error}
      >
        <TimeField
          name="appointment"
          pickerLabels={picker.pickerLabels}
          pickerLabel={picker.pickerLabel}
          defaultValue="11:30"
          clearLabel="Clear time"
          presets={[
            { label: 'Opening · 09:00', value: '09:00' },
            { label: 'Booked · 11:15', value: '11:15' },
            { label: 'Morning · 11:30', value: '11:30' },
            { label: 'Lunch · 12:30', value: '12:30' },
            { label: 'Afternoon · 14:00', value: '14:00' },
          ]}
          disabledTimes={['11:15', '12:00-13:00']}
          min="09:00"
          max="17:00"
          step={900}
          required
          onBlur={(event) => setError(timeError(event.currentTarget))}
          onInput={(event) => {
            if (error) setError(timeError(event.currentTarget));
          }}
        />
      </FormField>
    </div>
  );
}

export default {
  group: 'Fields',
  render: TimeFieldDemo,
  icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18 M12 7v5l4 2',
} satisfies Example;
