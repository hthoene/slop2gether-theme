'use client';

import { forwardRef, useId } from 'react';
import { classes, type ControlProps } from './control.js';
import { useTexts } from './language.js';

export const transitMapTexts = {
  startLabel: 'Start',
  changeLabel: 'Change to',
  endLabel: 'End',
};

export type TransitLine = { id: string; label: string };
export type TransitStop = { id: string; label: string; lines: readonly string[] };
export type TransitMapLeg = { line: string; from: string; to: string };

type JourneyLabels = {
  startLabel: string;
  changeLabel: string;
  endLabel: string;
};

export type TransitMapProps = Omit<ControlProps<'div'>, 'children' | 'role'> &
  Partial<JourneyLabels> & {
    label: string;
    lines: readonly TransitLine[];
    stops: readonly TransitStop[];
    value: string;
    onValueChange: (id: string) => void;
    journey?: readonly TransitMapLeg[];
  };

function tracks(lines: readonly TransitLine[], stops: readonly TransitStop[]) {
  return lines.map(({ id, label }) => {
    const serves = stops.map((stop) => stop.lines.includes(id));
    return { id, label, serves, first: serves.indexOf(true), last: serves.lastIndexOf(true) };
  });
}

function trackSegment(index: number, first: number, last: number) {
  if (index < first || index > last || first === last) return;
  if (index === first) return 'start';
  if (index === last) return 'end';
  return 'through';
}

function traceJourney(
  journey: readonly TransitMapLeg[],
  stops: readonly TransitStop[],
  routes: ReturnType<typeof tracks>,
  { startLabel, changeLabel, endLabel }: JourneyLabels,
) {
  const notes = new Map<string, string>();
  const segments = stops.map(() => new Map<string, string>());
  journey.forEach(({ line, from, to }, leg) => {
    const route = routes.find(({ id }) => id === line);
    const start = stops.findIndex(({ id }) => id === from);
    const end = stops.findIndex(({ id }) => id === to);
    if (!route?.serves[start] || !route.serves[end] || start === end) return;
    const first = Math.min(start, end);
    const last = Math.max(start, end);
    for (let index = first; index <= last; index++) {
      const segment = trackSegment(index, first, last);
      if (segment) segments[index].set(line, segment);
    }
    notes.set(from, leg ? `${changeLabel} ${route.label}` : `${startLabel} · ${route.label}`);
    if (leg === journey.length - 1) notes.set(to, `${endLabel} · ${route.label}`);
  });
  return { notes, segments };
}

export const TransitMap = forwardRef<HTMLDivElement, TransitMapProps>(function TransitMap(
  {
    label,
    lines,
    stops,
    value,
    onValueChange,
    journey = [],
    startLabel,
    changeLabel,
    endLabel,
    className,
    ...props
  },
  ref,
) {
  const texts = useTexts('TransitMap', transitMapTexts, { startLabel, changeLabel, endLabel });
  const name = useId();
  const routes = tracks(lines, stops);
  if (!routes.length || !stops.length) return null;
  const { notes, segments } = traceJourney(journey, stops, routes, {
    startLabel: texts.startLabel,
    changeLabel: texts.changeLabel,
    endLabel: texts.endLabel,
  });
  return (
    <div
      {...props}
      ref={ref}
      className={classes('s2g-transit-map', className)}
      role="radiogroup"
      aria-label={label}
      data-journey={notes.size ? '' : undefined}
    >
      <div aria-hidden="true">
        {routes.map((line) => (
          <span key={line.id}>{line.label}</span>
        ))}
      </div>
      {stops.map((stop, index) => {
        const note = notes.get(stop.id);
        const served = routes.filter((line) => line.serves[index]);
        const ride = served.filter((line) => segments[index].has(line.id));
        const description =
          note ?? (ride.length ? ride : served).map((line) => line.label).join(', ');
        return (
          <label key={stop.id}>
            <input
              type="radio"
              name={name}
              value={stop.id}
              checked={value === stop.id}
              aria-label={[stop.label, description].filter(Boolean).join(', ')}
              onChange={() => onValueChange(stop.id)}
            />
            <span aria-hidden="true">
              {routes.map(({ id, first, last, serves }) => (
                <span key={id} data-track={trackSegment(index, first, last)}>
                  {segments[index].has(id) && <span data-ride={segments[index].get(id)} />}
                  {serves[index] && <i />}
                </span>
              ))}
            </span>
            <strong>
              {stop.label}
              {note && <small>{note}</small>}
            </strong>
          </label>
        );
      })}
    </div>
  );
});
