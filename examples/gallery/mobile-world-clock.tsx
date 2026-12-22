import { useState } from 'react';
import { DateField, FormField, TimeField, WorldClock } from '@slop2gether/react';
import { getDateLimits } from '@slop2gether/theme/components/date-field.mjs';
import { getTimeError } from '@slop2gether/theme/components/time-field.mjs';
import { studios } from './nightjar';

const styles = `
  .nightjar {
    container-type: inline-size;
    max-inline-size: 24rem;
    margin-inline: auto;
    --s2g-control-height: 2.75rem;
  }
  .nightjar [aria-live]:empty {
    min-block-size: 22rem;
  }
  .nightjar h3 {
    margin: 0;
    font-size: var(--s2g-font-size-xl);
    line-height: var(--s2g-line-height-tight);
    font-weight: var(--s2g-weight-semibold);
  }
  .nightjar p {
    color: var(--s2g-text-secondary);
  }
  .nightjar [data-schedule] {
    display: grid;
    grid-template-columns: 1.25fr 1fr;
    gap: var(--s2g-space-3);
    margin-block: var(--s2g-space-4);
  }
  @container (width < 20rem) {
    .nightjar [data-schedule] {
      grid-template-columns: minmax(0, 1fr);
    }
  }
`;

export function MobileWorldClock() {
  const [date, setDate] = useState('2027-03-19');
  const [time, setTime] = useState('19:30');
  const dateError = date ? getDateLimits({}).error(date) : 'Enter a soundcheck date.';
  const timeError = time ? getTimeError(time, {}) : 'Enter a time, such as 19:30.';
  return (
    <div className="nightjar">
      <style>{styles}</style>
      <h3>Nightjar Radio</h3>
      <p>Live soundcheck across five studios</p>
      <div data-schedule="">
        <FormField label="Date (UTC)" error={dateError}>
          <DateField
            required
            value={date}
            onChange={(event) => setDate(event.currentTarget.value)}
          />
        </FormField>
        <FormField label="Time (UTC)" error={timeError}>
          <TimeField
            required
            value={time}
            onChange={(event) => setTime(event.currentTarget.value)}
          />
        </FormField>
      </div>
      <div aria-live="polite" aria-atomic="true">
        {!dateError && !timeError && (
          <WorldClock
            label="Local soundcheck times"
            value={Date.parse(`${date}T${time}Z`)}
            places={studios}
          />
        )}
      </div>
    </div>
  );
}
