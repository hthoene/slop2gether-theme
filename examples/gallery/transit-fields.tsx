import { Fragment, useId } from 'react';
import {
  Button,
  Checkbox,
  DateField,
  FormField,
  IconButton,
  Select,
  TimeField,
  Typography,
} from '@slop2gether/react';
import { stopAccess, stops } from './brinewick';

export const padding = 'clamp(var(--s2g-space-2), 3.2%, var(--s2g-space-3))';
type Route = [number] | [number, number];
export type Search = { route: Route; date: string; time: string };

export function StopFields({
  route,
  change,
  openMap,
}: {
  route: Route;
  change: (route: Route) => void;
  openMap?: () => void;
}) {
  const id = useId();
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns:
          route.length === 1 ? 'auto minmax(0, 1fr)' : 'auto minmax(0, 1fr) auto',
        alignItems: 'center',
        rowGap: 'var(--s2g-space-2)',
        columnGap: 'var(--s2g-space-1)',
        fontSize: 'var(--s2g-font-size-sm)',
        fontWeight: 'var(--s2g-weight-semibold)',
        padding,
      }}
    >
      {route.map((stop, index) => (
        <Fragment key={index}>
          <label htmlFor={id + index}>
            {route.length === 1 ? 'Stop' : index === 0 ? 'From' : 'To'}
          </label>
          <Select
            id={id + index}
            ignoreAccents
            value={stop}
            onChange={(event) => {
              const next: Route = [...route];
              next[index] = Number(event.currentTarget.value);
              change(next);
            }}
          >
            {stops.map((name, id) => (
              <option key={name} value={id}>
                {name}
              </option>
            ))}
          </Select>
        </Fragment>
      ))}
      {route.length === 2 && (
        <IconButton
          label="Swap stops"
          title="Swap stops"
          onClick={() => change([route[1], route[0]])}
          style={{ gridColumn: 3, gridRow: 1 }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M7 20V4m-5 5 5-5 5 5m5-5v16m-5-5 5 5 5-5" />
          </svg>
        </IconButton>
      )}
      {openMap && (
        <Button
          aria-label="Map of transit lines"
          style={{ gridColumn: 3, gridRow: 2, paddingInline: 'var(--s2g-space-2)' }}
          onClick={openMap}
        >
          Map
        </Button>
      )}
    </div>
  );
}

export function TravelFields({
  search: { date, time, route },
  change,
  dateError,
  timeError,
}: {
  search: Search;
  change: (search: Search) => void;
  dateError?: string;
  timeError?: string;
}) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--s2g-space-2)' }}>
      <FormField label="Date" error={dateError} style={{ flex: '2 1 10.5rem' }}>
        <DateField
          required
          lang="en-GB"
          value={date}
          onChange={(event) => change({ route, time, date: event.currentTarget.value })}
        />
      </FormField>
      <FormField label="Time" error={timeError} style={{ flex: '1 1 8rem' }}>
        <TimeField
          required
          lang="en-GB"
          inputMode="numeric"
          maxLength={5}
          value={time}
          onChange={(event) => change({ route, date, time: event.currentTarget.value })}
        />
      </FormField>
    </div>
  );
}

export function StepFreeFilter({
  route,
  checked,
  change,
  empty,
}: {
  route: [number, number];
  checked: boolean;
  change: (checked: boolean) => void;
  empty: boolean;
}) {
  return (
    <>
      <label
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--s2g-space-2)',
          minBlockSize: 'var(--s2g-control-height)',
        }}
      >
        <Checkbox checked={checked} onChange={(event) => change(event.currentTarget.checked)} />
        Step-free journeys only
      </label>
      {checked && empty && (
        <Typography role="status">
          <strong>No confirmed step-free journeys.</strong>
          {route
            .map((index) => stops[index])
            .filter((name) => stopAccess(name) !== 'Step-free')
            .map((name) => (
              <span key={name} style={{ display: 'block' }}>
                {name} · {stopAccess(name)}
              </span>
            ))}
          Change a stop or clear the filter above to see all journeys.
        </Typography>
      )}
    </>
  );
}
