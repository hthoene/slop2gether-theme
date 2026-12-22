import { useMemo, useRef, useState } from 'react';
import {
  ActiveFilters,
  ActivityTimeline,
  DateRangeField,
  type DateRangeFieldProps,
  EmptyState,
  FormField,
  Highlight,
  SearchField,
  Select,
  SettingRow,
  Stack,
  Switch,
} from '@slop2gether/react';
import { getFieldFormat, isCalendarDate } from '@slop2gether/theme/components/field-format.mjs';
import { createHighlightMatcher } from '@slop2gether/theme/components/highlight.mjs';

type Activity = { id: string; dateTime: string; event: string; details?: string };
type HistoryProps = { events: readonly Activity[]; presets?: DateRangeFieldProps['presets'] };

const allDates = { start: '', end: '' };

function prepareEvents(events: readonly Activity[], timeZone: string) {
  const format = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  return events
    .map((item) => {
      const instant = new Date(item.dateTime);
      const { year, month, day, hour, minute } = Object.fromEntries(
        format.formatToParts(instant).map(({ type, value }) => [type, value]),
      );
      return {
        ...item,
        dateTime: instant.toISOString(),
        day: `${year.padStart(4, '0')}-${month}-${day}`,
        time: `${hour}:${minute}`,
      };
    })
    .sort((a, b) => b.dateTime.localeCompare(a.dateTime));
}

function matchingEvents(
  timeline: ReturnType<typeof prepareEvents>,
  query: string,
  { start, end }: DateRangeFieldProps['value'],
  ignoreAccents: boolean,
) {
  const terms = query.match(/\S+/g) ?? [];
  const matchers = terms.map((term) => createHighlightMatcher(term, { ignoreAccents }));
  const matches = timeline.filter(
    ({ day, event, details }) =>
      (!start || day >= start) &&
      (!end || day <= end) &&
      matchers.every((matcher) => matcher.test(event) || matcher.test(details ?? '')),
  );

  if (!terms.length) return matches;
  const marking = { query: terms, ignoreAccents };
  return matches.map((item) => ({
    ...item,
    event: <Highlight {...marking}>{item.event}</Highlight>,
    details: item.details && <Highlight {...marking}>{item.details}</Highlight>,
  }));
}

function HistoryResults({
  events,
  query,
  range,
  timeZone,
  ignoreAccents,
}: {
  events: readonly Activity[];
  query: string;
  timeZone: string;
  ignoreAccents: boolean;
  range: DateRangeFieldProps['value'];
}) {
  const timeline = useMemo(() => prepareEvents(events, timeZone), [events, timeZone]);
  const { start, end } = range;
  const invalid = (start && !isCalendarDate(start)) || (end && !isCalendarDate(end));
  const reversed = end && start > end;
  const items = invalid || reversed ? [] : matchingEvents(timeline, query, range, ignoreAccents);

  return (
    <>
      <div role="status" style={{ color: 'var(--s2g-text-secondary)' }}>
        {invalid ? (
          'Complete the date or clear the date filter.'
        ) : reversed ? (
          'Correct the date range to see events.'
        ) : items.length ? (
          `${items.length} of ${events.length} ${events.length === 1 ? 'event' : 'events'}`
        ) : (
          <EmptyState
            headingAs="h3"
            heading={events.length ? 'No matching events' : 'No activity yet'}
            description={
              events.length
                ? 'Try another keyword, change the dates or clear all filters.'
                : 'Events will appear here as they happen.'
            }
          />
        )}
      </div>
      <ActivityTimeline
        aria-label="Activity by day"
        items={items}
        groupByDay
        timeZone={timeZone}
        locale="en-GB"
      />
    </>
  );
}

const dates = getFieldFormat('date', { locale: 'en-GB' });

export function ActivityHistory({ events, presets }: HistoryProps) {
  const search = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [ignoreAccents, setIgnoreAccents] = useState(false);
  const [timeZone, setTimeZone] = useState('UTC');
  const [range, setRange] = useState(allDates);
  const filters = [];
  if (query.trim()) filters.push({ id: 'query', label: `Search: ${query.trim()}` });
  if (range.start) filters.push({ id: 'start', label: `From ${dates.show(range.start)}` });
  if (range.end) filters.push({ id: 'end', label: `Through ${dates.show(range.end)}` });

  return (
    <Stack>
      <FormField label="Search activity">
        <SearchField
          ref={search}
          placeholder="Event or details"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </FormField>
      <SettingRow label="Ignore accents">
        <Switch
          checked={ignoreAccents}
          onChange={(event) => setIgnoreAccents(event.currentTarget.checked)}
        />
      </SettingRow>
      <SettingRow label="Time zone">
        <Select value={timeZone} onChange={(event) => setTimeZone(event.currentTarget.value)}>
          <option value="UTC">UTC</option>
          <option value="America/New_York">New York</option>
          <option value="Europe/Berlin">Berlin</option>
        </Select>
      </SettingRow>
      <DateRangeField
        legend="Date range"
        lang="en-GB"
        value={range}
        onValueChange={setRange}
        presets={presets}
      />
      <ActiveFilters
        aria-label="Activity filters"
        filters={filters}
        emptyFocusRef={search}
        onRemove={(id) => {
          if (id === 'query') setQuery('');
          else setRange({ ...range, [id]: '' });
        }}
        onClearAll={() => {
          setQuery('');
          setRange(allDates);
        }}
      />
      <HistoryResults
        events={events}
        query={query}
        range={range}
        timeZone={timeZone}
        ignoreAccents={ignoreAccents}
      />
    </Stack>
  );
}

const activity = [
  {
    id: 'sent',
    dateTime: '2026-03-06T09:30:00Z',
    event: 'Newsletter sent',
    details: 'Studio notes reached 1,284 subscribers.',
  },
  {
    id: 'approved',
    dateTime: '2026-03-06T00:15:00Z',
    event: 'Café guide draft approved',
    details: 'Maya approved Studio notes.',
  },
  {
    id: 'updated',
    dateTime: '2026-03-05T23:40:00Z',
    event: 'Café guide cover updated',
    details: 'Théo added a photo to Studio notes.',
  },
  {
    id: 'invited',
    dateTime: '2026-03-05T12:05:00Z',
    event: 'Reviewer invited',
    details: 'Maya joined the editorial team.',
  },
  {
    id: 'created',
    dateTime: '2026-03-04T10:00:00Z',
    event: 'Café guide draft created',
    details: 'Théo started Studio notes.',
  },
];

export function ActivityHistoryDemo() {
  return (
    <ActivityHistory
      events={activity}
      presets={[
        { label: '4–5 Mar', start: '2026-03-04', end: '2026-03-05' },
        { label: '6 Mar', start: '2026-03-06', end: '2026-03-06' },
      ]}
    />
  );
}
