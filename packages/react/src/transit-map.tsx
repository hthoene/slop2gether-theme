import { forwardRef, useId } from 'react';
import { classes, type ControlProps } from './control.js';

export type TransitLine = { id: string; label: string };
export type TransitStop = { id: string; label: string; lines: readonly string[] };

export type TransitMapProps = Omit<ControlProps<'div'>, 'children' | 'role'> & {
  label: string;
  lines: readonly TransitLine[];
  stops: readonly TransitStop[];
  value: string;
  onValueChange: (id: string) => void;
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

export const TransitMap = forwardRef<HTMLDivElement, TransitMapProps>(function TransitMap(
  { label, lines, stops, value, onValueChange, className, ...props },
  ref,
) {
  const name = useId();
  const routes = tracks(lines, stops);
  if (!routes.length || !stops.length) return null;
  return (
    <div
      {...props}
      ref={ref}
      className={classes('s2g-transit-map', className)}
      role="radiogroup"
      aria-label={label}
    >
      <div aria-hidden="true">
        {routes.map((line) => (
          <span key={line.id}>{line.label}</span>
        ))}
      </div>
      {stops.map((stop, index) => {
        const served = routes.filter((line) => line.serves[index]);
        return (
          <label key={stop.id}>
            <input
              type="radio"
              name={name}
              value={stop.id}
              checked={value === stop.id}
              aria-label={[stop.label, ...served.map((line) => line.label)].join(', ')}
              onChange={() => onValueChange(stop.id)}
            />
            <span aria-hidden="true">
              {routes.map(({ id, first, last, serves }) => (
                <span key={id} data-track={trackSegment(index, first, last)}>
                  {serves[index] && <i />}
                </span>
              ))}
            </span>
            <strong>{stop.label}</strong>
          </label>
        );
      })}
    </div>
  );
});
