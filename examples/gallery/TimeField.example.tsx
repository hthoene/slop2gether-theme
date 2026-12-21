import { useState } from 'react';
import { FormField, TimeField } from '@slop2gether/react';
import type { Example } from './gallery';

function timeError(validity: ValidityState) {
  if (validity.badInput || validity.valueMissing) return 'Enter a complete time.';
  if (validity.rangeUnderflow || validity.rangeOverflow)
    return 'Choose a time from 09:00 to 17:00.';
  if (validity.stepMismatch) return 'Choose a quarter hour, such as 10:15.';
  return null;
}

function TimeFieldDemo() {
  const [error, setError] = useState<string | null>(null);
  return (
    <FormField
      label="Appointment time (required)"
      hint="09:00 to 17:00 in 15-minute steps."
      error={error}
    >
      <TimeField
        name="appointment"
        defaultValue="10:30"
        min="09:00"
        max="17:00"
        step={900}
        required
        onBlur={(event) => setError(timeError(event.currentTarget.validity))}
        onInput={(event) => {
          if (error) setError(timeError(event.currentTarget.validity));
        }}
      />
    </FormField>
  );
}

export default {
  group: 'Fields',
  render: TimeFieldDemo,
  icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18 M12 7v5l4 2',
} satisfies Example;
