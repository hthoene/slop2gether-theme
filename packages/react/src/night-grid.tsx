'use client';

import { useState, type KeyboardEvent, type SyntheticEvent } from 'react';
import { calendarMonth } from '@slop2gether/theme/components/calendar.mjs';
import { nextStay, type Stay } from '@slop2gether/theme/components/night-availability.mjs';
import { useLocale } from './language.js';
import { NightOffer } from './night-offer.js';
import {
  isPossible,
  type NightAvailabilityUnit,
  type NightDay,
  type Plan,
  type StayChoice,
} from './night-plan.js';
import { NightBlock, NightCells } from './night-row.js';

function cellAt(event: SyntheticEvent) {
  const cell = (event.target as Element).closest<HTMLElement>('[role="gridcell"]');
  const unit = cell?.closest<HTMLElement>('[data-unit]')?.dataset.unit;
  return cell && unit ? { cell, unit, date: cell.dataset.date! } : undefined;
}

type Target = { unit: string; date: string };

/** Arrows move by day and unit, Home and End by week, Page Up and Page Down by month. */
function moveTarget(
  event: KeyboardEvent,
  { unit, date }: Target,
  units: readonly NightAvailabilityUnit[],
  limits: { min: string; max: string; locale?: string },
): Target | undefined {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
    const index = units.findIndex(({ id }) => id === unit) + (event.key === 'ArrowUp' ? -1 : 1);
    return { unit: units[Math.min(units.length - 1, Math.max(0, index))].id, date };
  }
  const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
  const next = calendarMonth(date, limits).move(event.key, rtl, event.shiftKey);
  return next ? { unit, date: next } : undefined;
}

/** Dates stay above the rows and name their columns. */
function Headings({ days, heading }: { days: readonly NightDay[]; heading: string }) {
  const months: { name: string; start: number; length: number }[] = [];
  for (const [index, { month }] of days.entries()) {
    const last = months.at(-1);
    if (last?.name === month) last.length++;
    else months.push({ name: month, start: index + 1, length: 1 });
  }
  return (
    <div role="row" data-heading="">
      <div role="columnheader">{heading}</div>
      <div role="presentation" data-nights="">
        {months.map(({ name, start, length }) => (
          <div
            key={name}
            aria-hidden="true"
            data-month=""
            style={{ gridColumn: `${start} / span ${length}` }}
          >
            <span>{name}</span>
          </div>
        ))}
        {days.map(({ date, weekday, day, full }, index) => (
          <div
            key={date}
            role="columnheader"
            data-date={date}
            aria-label={full}
            style={{ gridColumn: index + 1 }}
          >
            <span>{weekday}</span>
            <strong>{day}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

type RowProps = {
  unit: NightAvailabilityUnit;
  days: readonly NightDay[];
  plan: Plan;
  value: StayChoice;
  /** The chosen stay, or the one under the pointer while the departure is open. */
  preview: StayChoice;
  active?: string;
  onChoose: (stay: Stay, unit: string) => void;
};

function UnitRow({ unit, days, plan, value, preview, active, onChoose }: RowProps) {
  const possible = !!preview.arrival && isPossible(unit, preview, plan);
  const selected = possible && !!value.departure && value.unit === unit.id;
  const stay = preview.departure ? preview : { ...preview, departure: preview.arrival };
  return (
    <div role="row" data-unit={unit.id} data-selected={selected || undefined}>
      <div role="rowheader">
        <div>
          <strong>{unit.heading ?? unit.name}</strong>
          {unit.details && <small>{unit.details}</small>}
        </div>
        <div data-offer="">
          <NightOffer
            plan={plan}
            unit={unit}
            value={value}
            selected={selected}
            onChoose={onChoose}
          />
        </div>
      </div>
      <div role="presentation" data-nights="">
        {preview.arrival && !unit.unavailable && (
          <NightBlock
            stay={stay}
            days={days}
            kind={selected ? 'chosen' : possible ? 'possible' : 'blocked'}
          />
        )}
        <NightCells
          unit={unit}
          days={days}
          plan={plan}
          active={active}
          chosen={selected ? value : undefined}
        />
      </div>
    </div>
  );
}

type NightGridProps = {
  label: string;
  units: readonly NightAvailabilityUnit[];
  days: readonly NightDay[];
  plan: Plan;
  value: StayChoice;
  initialDate: string;
  locale?: string;
  onChange: (stay: Stay, unit: string) => void;
  onCancel: () => void;
  onReveal: (arrival: string, departure: string) => void;
};

export function NightGrid(props: NightGridProps) {
  const { label, units, days, plan, value, initialDate } = props;
  const locale = useLocale(props.locale);
  const [active, setActive] = useState<Target>();
  const [hovered, setHovered] = useState('');
  const [min, max] = [days[0].date, days[days.length - 1].date];
  const reached = {
    unit: units.find(({ id }) => id === active?.unit)?.id ?? units[0]?.id,
    date: active && min <= active.date && active.date <= max ? active.date : initialDate,
  };
  const pending = !!value.arrival && !value.departure;
  const preview = pending && hovered > value.arrival ? { ...value, departure: hovered } : value;

  function onKeyDown(event: KeyboardEvent) {
    const target = cellAt(event);
    if (!target) return;
    if (event.key === 'Escape' && pending) {
      event.stopPropagation();
      setHovered('');
      props.onCancel();
      return;
    }
    const next = moveTarget(event, target, units, { min, max, locale });
    if (!next) return;
    event.preventDefault();
    const row = event.currentTarget.querySelector(`[data-unit="${CSS.escape(next.unit)}"]`);
    const cell = row?.querySelector<HTMLElement>(`[role="gridcell"][data-date="${next.date}"]`);
    cell?.focus({ preventScroll: true });
    cell?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  return (
    <div
      role="grid"
      aria-label={label}
      aria-multiselectable="true"
      onClick={(event) => {
        const target = cellAt(event);
        if (!target) return;
        setHovered('');
        props.onChange(nextStay(value, target.date), target.unit);
      }}
      onFocus={(event) => {
        const target = cellAt(event);
        if (!target) return;
        setActive({ unit: target.unit, date: target.date });
        if (pending) setHovered(target.date);
      }}
      onKeyDown={onKeyDown}
      onPointerOver={(event) => {
        if (pending && event.pointerType !== 'touch') setHovered(cellAt(event)?.date ?? '');
      }}
      onPointerLeave={() => setHovered('')}
    >
      <Headings days={days} heading={plan.texts.unitHeading} />
      {units.map((unit) => (
        <UnitRow
          key={unit.id}
          unit={unit}
          days={days}
          plan={plan}
          value={value}
          preview={preview}
          active={reached.unit === unit.id ? reached.date : undefined}
          onChoose={(stay, id) => {
            setHovered('');
            props.onChange(stay, id);
            props.onReveal(stay.arrival, stay.departure);
          }}
        />
      ))}
    </div>
  );
}
