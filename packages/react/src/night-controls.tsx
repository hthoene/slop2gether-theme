'use client';

import { Button } from './button.js';
import { IconButton } from './icon-button.js';
import type { NightAvailabilityUnit, NightDay, NightTexts } from './night-plan.js';
import { StopMark } from './night-row.js';
import type { useNightScroll } from './night-scroll.js';
import { Select } from './select.js';

function Arrow({ back = false }: { back?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d={back ? 'M10 3 5 8l5 5' : 'm6 3 5 5-5 5'} />
    </svg>
  );
}

type ToolbarProps = {
  texts: NightTexts;
  days: readonly NightDay[];
  scroll: ReturnType<typeof useNightScroll>;
  status: string;
  onClear?: () => void;
};

export function NightToolbar({ texts, days, scroll, status, onClear }: ToolbarProps) {
  const months = days.filter(
    ({ date }, index) => !index || date.slice(0, 7) !== days[index - 1].date.slice(0, 7),
  );
  return (
    <div data-toolbar="">
      <div>
        <IconButton
          label={texts.earlier}
          aria-disabled={scroll.atStart}
          onClick={() => scroll.page(-1)}
        >
          <Arrow back />
        </IconButton>
        <Select
          aria-label={texts.month}
          value={scroll.month}
          onChange={(event) => {
            const month = event.currentTarget.value;
            const first = months.find(({ date }) => date.startsWith(month));
            if (first) scroll.scrollTo(first.date);
          }}
        >
          {months.map(({ date, month }) => (
            <option key={date} value={date.slice(0, 7)}>
              {month}
            </option>
          ))}
        </Select>
        <IconButton label={texts.later} aria-disabled={scroll.atEnd} onClick={() => scroll.page(1)}>
          <Arrow />
        </IconButton>
      </div>
      <output aria-atomic="true">{status}</output>
      <Button aria-disabled={!onClear} onClick={onClear}>
        {texts.clear}
      </Button>
    </div>
  );
}

/** Explains only the marks that appear in the data. */
export function NightKey({
  texts,
  units,
  days,
}: {
  texts: NightTexts;
  units: readonly NightAvailabilityUnit[];
  days: readonly NightDay[];
}) {
  const nights = units.flatMap((unit) => days.flatMap(({ date }) => unit.nights[date] ?? []));
  const longest = Math.min(
    ...nights.flatMap(({ taken, minNights = 1 }) => (!taken && minNights > 1 ? [minNights] : [])),
  );
  return (
    <ul>
      {nights.some(({ taken }) => taken) && (
        <>
          <li>
            <i data-block="taken" />
            {texts.keyTaken}
          </li>
          <li>{texts.keyChangeover}</li>
        </>
      )}
      {Number.isFinite(longest) && (
        <li>
          <strong>{texts.minMark(longest)}</strong>
          {texts.keyMinNights}
        </li>
      )}
      {nights.some(({ taken, noArrival }) => !taken && noArrival) && (
        <li>
          <StopMark />
          {texts.noArrivalDay}
        </li>
      )}
      {nights.some(({ noDeparture }) => noDeparture) && (
        <li>
          <StopMark leaving />
          {texts.noDepartureDay}
        </li>
      )}
    </ul>
  );
}
