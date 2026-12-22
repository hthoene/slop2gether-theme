import { memo } from 'react';
import {
  takenStays,
  type Stay,
  type StayUnit,
} from '@slop2gether/theme/components/night-availability.mjs';
import { describeDay, type NightDay, type Plan } from './night-plan.js';

/** A stay lies across its nights. The slanted ends leave half of the first and last day open. */
export function NightBlock({
  stay,
  days,
  kind,
}: {
  stay: Stay;
  days: readonly NightDay[];
  kind: 'taken' | 'chosen' | 'possible' | 'blocked';
}) {
  const start = days.findIndex(({ date }) => date === stay.arrival);
  const end = days.findIndex(({ date }) => date === stay.departure);
  const first = start < 0 ? 1 : start + 1;
  const last = end < 0 ? days.length + 1 : end + 1;
  if (last <= first || stay.arrival > days[days.length - 1].date) return null;
  return <i data-block={kind} style={{ gridColumn: `${first} / ${last}` }} />;
}

/** A crossed-out arrow into a day, or out of it. */
export function StopMark({ leaving = false }: { leaving?: boolean }) {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true" data-leaving={leaving || undefined}>
      <path d="M1 6h7M5.5 3.5 8 6 5.5 8.5M11 2v8M2.5 1.5l7 9" />
    </svg>
  );
}

type NightCellsProps = {
  unit: StayUnit;
  days: readonly NightDay[];
  plan: Plan;
  /** The date in this row that Tab reaches. */
  active?: string;
  /** Chosen nights of this unit, so their prices stay legible on the filled block. */
  chosen?: Stay;
};

/** Cells only change with their data. The grid around them handles every event. */
export const NightCells = memo(function NightCells({
  unit,
  days,
  plan,
  active,
  chosen,
}: NightCellsProps) {
  return (
    <>
      {takenStays(
        unit,
        days.map(({ date }) => date),
      ).map((stay) => (
        <NightBlock key={stay.arrival} stay={stay} days={days} kind="taken" />
      ))}
      {days.map((day, index) => {
        const { date } = day;
        const night = unit.nights[date];
        const free = night && !night.taken;
        const inside = !!chosen && chosen.arrival <= date && date < chosen.departure;
        return (
          <button
            key={date}
            type="button"
            role="gridcell"
            data-date={date}
            data-month-start={index > 0 && date.endsWith('-01') ? '' : undefined}
            style={{ gridColumn: index + 1 }}
            tabIndex={date === active ? 0 : -1}
            aria-label={describeDay(unit, day, plan)}
            aria-selected={inside}
          >
            {free && (night.minNights ?? 1) > 1 && !night.noArrival && (
              <small>{plan.texts.minMark(night.minNights!)}</small>
            )}
            {free && night.noArrival && <StopMark />}
            {!free && night?.noDeparture && <StopMark leaving />}
            {free && <span>{plan.formatPrice(night.price)}</span>}
          </button>
        );
      })}
    </>
  );
});
