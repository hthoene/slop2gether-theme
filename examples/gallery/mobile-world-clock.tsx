import { useState } from 'react';
import {
  DateField,
  FormField,
  FormGroup,
  NumberField,
  SegmentedControl,
  Select,
  TimeField,
  WorldClock,
} from '@slop2gether/react';
import { getDateLimits } from '@slop2gether/theme/components/date-field.mjs';
import { getTimeError } from '@slop2gether/theme/components/time-field.mjs';
import { references, resolveStudioTime, studios, studioTime } from './nightjar';

const styles = `
  .nightjar {
    container-type: inline-size;
    max-inline-size: 24rem;
    margin-inline: auto;
    --s2g-control-height: 2.75rem;
  }
  .nightjar > [aria-live]:empty {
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
  .nightjar [data-schedule] > :first-child,
  .nightjar [data-schedule] > :last-child,
  .nightjar [data-schedule] > fieldset {
    grid-column: 1 / -1;
  }
  @container (width < 20rem) {
    .nightjar [data-schedule] {
      grid-template-columns: minmax(0, 1fr);
    }
  }
`;

export function MobileWorldClock() {
  const [zone, setZone] = useState('UTC');
  const [choice, setChoice] = useState<number>();
  const [date, setDate] = useState('2027-03-19');
  const [time, setTime] = useState('18:15');
  const [duration, setDuration] = useState('45');
  const minutes = Number(duration);
  const durationError =
    Number.isInteger(minutes) && minutes >= 1 && minutes <= 1440
      ? ''
      : 'Enter a whole number from 1 to 1440 minutes.';
  const dateError = date ? getDateLimits({}).error(date) : 'Enter a soundcheck date.';
  const timeError = time ? getTimeError(time, {}) : 'Enter a time, such as 19:30.';
  const { matches, error } =
    dateError || timeError ? { matches: [], error: '' } : resolveStudioTime(date, time, zone);
  const instant =
    matches.length === 1
      ? matches[0].instant
      : matches.find((match) => match.instant === choice)?.instant;

  function changeZone(next: string) {
    if (instant !== undefined) {
      const local = studioTime(instant, next);
      setDate(local.date);
      setTime(local.time);
      setChoice(instant);
    }
    setZone(next);
  }

  return (
    <div className="nightjar">
      <style>{styles}</style>
      <h3>Nightjar Radio</h3>
      <p>Live soundcheck across five studios</p>
      <div data-schedule="">
        <FormField label="Time zone">
          <Select value={zone} onChange={(event) => changeZone(event.currentTarget.value)}>
            {references.map(({ name, timeZone }) => (
              <option key={timeZone} value={timeZone}>
                {name}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="Date" error={dateError}>
          <DateField
            required
            value={date}
            onChange={(event) => {
              setDate(event.currentTarget.value);
              setChoice(undefined);
            }}
          />
        </FormField>
        <FormField label="Start time" error={timeError || error} aria-live="polite">
          <TimeField
            required
            value={time}
            validationError={error}
            onChange={(event) => {
              setTime(event.currentTarget.value);
              setChoice(undefined);
            }}
          />
        </FormField>
        {matches.length > 1 && (
          <FormGroup legend={`${time} occurs twice. Choose a time.`}>
            <SegmentedControl
              label="Soundcheck occurrence"
              items={matches.map(({ instant, offset }, index) => ({
                value: String(instant),
                label: `${index === 0 ? 'First' : 'Second'} · ${offset}`,
              }))}
              value={choice === undefined ? '' : String(choice)}
              onValueChange={(value) => setChoice(Number(value))}
            />
          </FormGroup>
        )}
        <FormField label="Duration (minutes)" error={durationError} aria-live="polite">
          <NumberField
            required
            min={1}
            max={1440}
            value={duration}
            decreaseLabel="Decrease duration"
            increaseLabel="Increase duration"
            onChange={(event) => setDuration(event.currentTarget.value)}
          />
        </FormField>
      </div>
      <div aria-live="polite" aria-atomic="true">
        {instant !== undefined && !durationError && (
          <WorldClock
            label="Local soundcheck times"
            value={instant}
            durationMinutes={minutes}
            referenceTimeZone={zone}
            places={studios}
          />
        )}
      </div>
    </div>
  );
}
