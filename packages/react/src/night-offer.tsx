'use client';

import {
  addDays,
  arrivalIssue,
  countNights,
  latestDeparture,
  nearestStay,
  stayIssue,
  type Stay,
  type StayIssue,
} from '@slop2gether/theme/components/night-availability.mjs';
import type { NightAvailabilityUnit, NightTexts, Plan, StayChoice } from './night-plan.js';

export function explainIssue(issue: StayIssue, texts: NightTexts, day: (date: string) => string) {
  if (issue.reason) return issue.reason;
  const date = day(issue.date);
  switch (issue.type) {
    case 'taken':
      return texts.takenOn(date);
    case 'tooShort':
      return texts.tooShort(issue.nights ?? 1, date);
    case 'tooLong':
      return texts.tooLong(issue.nights ?? 1, date);
    case 'noArrival':
      return texts.noArrivalOn(date);
    case 'noDeparture':
      return texts.noDepartureOn(date);
    default:
      return texts.closedOn(date);
  }
}

/** The chosen dates in words, with the reason when the unit just asked for does not suit. */
export function describeChoice(
  value: StayChoice,
  unit: NightAvailabilityUnit | undefined,
  { texts, day, range, checkStay }: Plan,
) {
  const { arrival, departure } = value;
  if (!arrival) return texts.chooseArrival;
  const dates = departure
    ? texts.chosenStay(range(value), countNights(value))
    : texts.chooseDeparture(day(arrival));
  if (!unit || unit.unavailable) return dates;
  const issue = departure ? stayIssue(unit, value, checkStay) : arrivalIssue(unit, arrival);
  return issue ? `${dates} · ${unit.name}: ${explainIssue(issue, texts, day)}` : dates;
}

type OfferProps = {
  plan: Plan;
  unit: NightAvailabilityUnit;
  value: StayChoice;
  selected: boolean;
  onChoose: (stay: Stay, unit: string) => void;
};

function Nearest({ plan, unit, value, onChoose }: Omit<OfferProps, 'selected'>) {
  const { texts, range, formatPrice, getTotal, checkStay } = plan;
  const wanted = {
    arrival: value.arrival,
    departure:
      value.departure || addDays(value.arrival, unit.nights[value.arrival]?.minNights ?? 1),
  };
  const stay = nearestStay(unit, wanted, checkStay);
  if (!stay) return <small>{texts.noneNearby}</small>;
  const dates = range(stay);
  const price = formatPrice(getTotal(unit, stay).amount);
  return (
    <button
      type="button"
      aria-label={texts.chooseNearest(unit.name, dates, price)}
      onClick={() => onChoose(stay, unit.id)}
    >
      <span>{dates}</span> <strong>{price}</strong>
    </button>
  );
}

function StartingPrice({ plan, unit }: Pick<OfferProps, 'plan' | 'unit'>) {
  const prices = Object.values(unit.nights).flatMap(({ taken, price }) => (taken ? [] : [price]));
  if (!prices.length) return <span>{plan.texts.fullyTaken}</span>;
  return <span>{plan.texts.from(plan.formatPrice(Math.min(...prices)))}</span>;
}

/** The answer of one unit to the chosen dates: a total, or a reason with the nearest stay. */
export function NightOffer({ plan, unit, value, selected, onChoose }: OfferProps) {
  const { texts, day, formatPrice } = plan;
  if (unit.unavailable) return <span>{unit.unavailable}</span>;
  if (!value.arrival) return <StartingPrice plan={plan} unit={unit} />;
  const issue = value.departure
    ? stayIssue(unit, value, plan.checkStay)
    : arrivalIssue(unit, value.arrival);
  if (issue) {
    return (
      <>
        <span>{explainIssue(issue, texts, day)}</span>
        <Nearest plan={plan} unit={unit} value={value} onChoose={onChoose} />
      </>
    );
  }
  if (!value.departure) {
    const { minNights = 1 } = unit.nights[value.arrival];
    return (
      <>
        <span>{texts.freeUntil(day(latestDeparture(unit, value.arrival)))}</span>
        {minNights > 1 && <small>{texts.minNights(minNights)}</small>}
      </>
    );
  }
  const { amount, note } = plan.getTotal(unit, value);
  const price = formatPrice(amount);
  return (
    <>
      <button
        type="button"
        data-total=""
        aria-pressed={selected}
        aria-label={texts.chooseTotal(unit.name, price)}
        onClick={() => onChoose(value, unit.id)}
      >
        <strong>{price}</strong>
        <span>{selected ? texts.chosen : texts.choose}</span>
      </button>
      {note && <small>{note}</small>}
    </>
  );
}
