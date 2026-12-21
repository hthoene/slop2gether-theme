import { useState } from 'react';
import { DateField, FormField, Switch } from '@slop2gether/react';
import type { Example } from './gallery';

function DateFieldDemo() {
  const [date, setDate] = useState('2027-06-12');
  const [limited, setLimited] = useState(false);
  const outsideJune = limited && date.length === 10 && !date.startsWith('2027-06-');

  return (
    <div className="field-demo">
      <FormField
        label="Visit date"
        hint={
          limited
            ? 'June 1–30, 2027 (YYYY-MM-DD)'
            : 'Type YYYY-MM-DD or use the calendar heading to jump to a month and year.'
        }
        error={outsideJune ? 'Choose a date in June or turn off the limit.' : null}
      >
        <DateField
          name="visit"
          min={limited ? '2027-06-01' : undefined}
          max={limited ? '2027-06-30' : undefined}
          value={date}
          onChange={(event) => setDate(event.currentTarget.value)}
        />
      </FormField>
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
