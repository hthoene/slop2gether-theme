'use client';

import { forwardRef, useMemo, useRef, useState, type ForwardedRef, type ReactElement } from 'react';
import {
  sumNights,
  type CheckStay,
  type Stay,
} from '@slop2gether/theme/components/night-availability.mjs';
import { classes, type ControlProps } from './control.js';
import { useLocale, useTexts } from './language.js';
import { NightKey, NightToolbar } from './night-controls.js';
import { NightGrid } from './night-grid.js';
import { describeChoice } from './night-offer.js';
import {
  dateFormats,
  isPossible,
  listDays,
  type NightAvailabilityUnit,
  type Plan,
  type StayChoice,
  type StayTotal,
} from './night-plan.js';
import { useNightScroll } from './night-scroll.js';

export type { NightAvailabilityUnit, StayChoice, StayTotal };

const nightTexts = (count: number) => (count === 1 ? '1 night' : `${count} nights`);

export const nightAvailabilityTexts = {
  unitHeading: 'Room',
  earlier: 'Earlier nights',
  later: 'Later nights',
  month: 'Month',
  clear: 'Clear dates',
  chooseArrival: 'Choose the day you arrive.',
  chooseDeparture: (arrival: string) => `Arriving ${arrival}. Choose the day you leave.`,
  chosenStay: (dates: string, count: number) => `${dates}, ${nightTexts(count)}`,
  from: (price: string) => `From ${price} a night`,
  fullyTaken: 'No free nights',
  freeUntil: (date: string) => `Free until ${date}`,
  minNights: (count: number) => `At least ${nightTexts(count)}`,
  minMark: (count: number) => `${count}+`,
  choose: 'Choose',
  chosen: 'Chosen',
  chooseTotal: (unit: string, price: string) => `${unit}, ${price} in total`,
  chooseNearest: (unit: string, dates: string, price: string) =>
    `Nearest dates for ${unit}: ${dates}, ${price} in total`,
  noneNearby: 'Nothing free nearby',
  takenOn: (date: string) => `Taken on ${date}`,
  closedOn: (date: string) => `Not on offer on ${date}`,
  tooShort: (count: number, date: string) => `At least ${nightTexts(count)} from ${date}`,
  tooLong: (count: number, date: string) => `At most ${nightTexts(count)} from ${date}`,
  noArrivalOn: (date: string) => `No arrivals on ${date}`,
  noDepartureOn: (date: string) => `No departures on ${date}`,
  free: 'Free',
  taken: 'Taken',
  closed: 'Not on offer',
  arrivalOnly: 'Free from this day, arrival only',
  departureOnly: 'Taken from this day, departure only',
  noArrivalDay: 'No arrivals',
  noDepartureDay: 'No departures',
  keyTaken: 'Taken',
  keyChangeover: 'Slanted ends: leave or arrive that day',
  keyMinNights: 'Minimum nights when arriving that day',
};

export type NightAvailabilityProps<Unit extends NightAvailabilityUnit = NightAvailabilityUnit> =
  Omit<ControlProps<'div'>, 'children' | 'onChange' | 'defaultValue'> & {
    label: string;
    units: readonly Unit[];
    /** First arrival day and last departure day on show. */
    from: string;
    to: string;
    value: StayChoice;
    onValueChange: (value: StayChoice) => void;
    formatPrice: (amount: number) => string;
    /** Total with every compulsory cost. Without it, the night prices are added up. */
    getTotal?: (unit: Unit, stay: Stay) => StayTotal;
    checkStay?: CheckStay<Unit>;
    /** First date in view when the overview appears. */
    initialDate?: string;
    onVisibleDateChange?: (date: string) => void;
    locale?: string;
    labels?: Partial<typeof nightAvailabilityTexts>;
  };

const noStay: StayChoice = { arrival: '', departure: '' };

type Props<Unit extends NightAvailabilityUnit> = NightAvailabilityProps<Unit>;

function usePlan<Unit extends NightAvailabilityUnit>({
  formatPrice,
  getTotal,
  checkStay,
  labels,
  locale,
}: Pick<Props<Unit>, 'formatPrice' | 'getTotal' | 'checkStay' | 'labels' | 'locale'>) {
  const texts = useTexts('NightAvailability', nightAvailabilityTexts, labels);
  const latest = useRef({ formatPrice, getTotal, checkStay, texts });
  latest.current = { formatPrice, getTotal, checkStay, texts };
  // Cells stay memoized while projects pass new functions with every render.
  const signature = [formatPrice(1234.5), ...Object.values(texts).map(String)].join();
  return useMemo(
    () =>
      ({
        ...dateFormats(locale),
        texts: latest.current.texts,
        formatPrice: (amount) => latest.current.formatPrice(amount),
        checkStay: (unit, stay) => latest.current.checkStay?.(unit as Unit, stay),
        getTotal: (unit, stay) =>
          latest.current.getTotal?.(unit as Unit, stay) ?? { amount: sumNights(unit, stay) },
      }) satisfies Plan,
    [locale, signature],
  );
}

function NightAvailabilityView<Unit extends NightAvailabilityUnit>(
  { formatPrice, getTotal, checkStay, labels, locale: ownLocale, ...props }: Props<Unit>,
  ref: ForwardedRef<HTMLDivElement>,
) {
  const {
    label,
    units,
    from,
    to,
    value,
    onValueChange,
    initialDate = value.arrival || from,
    onVisibleDateChange,
    className,
    ...container
  } = props;
  const locale = useLocale(ownLocale);
  const plan = usePlan({ formatPrice, getTotal, checkStay, labels, locale });
  const { texts } = plan;
  const days = useMemo(() => listDays(from, to, locale), [from, to, locale]);
  const scroll = useNightScroll(days, initialDate, onVisibleDateChange);
  const [asked, setAsked] = useState<string>();

  function change(stay: Stay, id: string) {
    const suits = (unit?: string) =>
      isPossible(
        units.find((item) => item.id === unit),
        stay,
        plan,
      );
    setAsked(id);
    onValueChange({ ...stay, unit: [id, value.unit].find(suits) });
  }

  return (
    <div
      role="group"
      aria-label={label}
      lang={locale}
      {...container}
      ref={ref}
      className={classes('s2g-night-availability', className)}
    >
      <NightToolbar
        texts={texts}
        days={days}
        scroll={scroll}
        status={describeChoice(
          value,
          units.find(({ id }) => id === asked),
          plan,
        )}
        onClear={value.arrival ? () => onValueChange(noStay) : undefined}
      />
      <div data-scroll="" ref={scroll.scroller}>
        <NightGrid
          label={label}
          units={units}
          days={days}
          plan={plan}
          value={value}
          initialDate={initialDate}
          locale={locale}
          onChange={change}
          onCancel={() => onValueChange(noStay)}
          onReveal={scroll.reveal}
        />
      </div>
      <NightKey texts={texts} units={units} days={days} />
    </div>
  );
}

/** Compares free nights, prices and totals of several places booked by the night. */
export const NightAvailability = forwardRef(NightAvailabilityView) as <
  Unit extends NightAvailabilityUnit,
>(
  props: NightAvailabilityProps<Unit> & { ref?: ForwardedRef<HTMLDivElement> },
) => ReactElement;
