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
  SettingRow,
  Stack,
  Switch,
} from '@slop2gether/react';
import { isCalendarDate } from '@slop2gether/theme/components/date-field.mjs';
import { createHighlightMatcher } from '@slop2gether/theme/components/highlight.mjs';

type Activity = { id: string; dateTime: string; event: string; details?: string };
type HistoryProps = { events: readonly Activity[]; presets?: DateRangeFieldProps['presets'] };

const allDates = { start: '', end: '' };

function prepareEvents(events: readonly Activity[]) {
  return events
    .map((item) => {
      const dateTime = new Date(item.dateTime).toISOString();
      return { ...item, dateTime, day: dateTime.slice(0, 10), time: dateTime.slice(11, 16) };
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
  ignoreAccents,
}: {
  events: readonly Activity[];
  query: string;
  ignoreAccents: boolean;
  range: DateRangeFieldProps['value'];
}) {
  const timeline = useMemo(() => prepareEvents(events), [events]);
  const { start, end } = range;
  const invalid = (start && !isCalendarDate(start)) || (end && !isCalendarDate(end));
  const reversed = end && start > end;
  const items = invalid || reversed ? [] : matchingEvents(timeline, query, range, ignoreAccents);

  return (
    <>
      <div role="status" style={{ margin: 0, color: 'var(--s2g-text-secondary)' }}>
        {invalid ? (
          'Enter a valid date in YYYY-MM-DD format or clear the date filter.'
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
        timeZone="UTC"
        locale="en-GB"
      />
    </>
  );
}

export function ActivityHistory({ events, presets }: HistoryProps) {
  const search = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [ignoreAccents, setIgnoreAccents] = useState(false);
  const [range, setRange] = useState(allDates);
  const filters = [];
  if (query.trim()) filters.push({ id: 'query', label: `Search: ${query.trim()}` });
  if (range.start) filters.push({ id: 'start', label: `From ${range.start}` });
  if (range.end) filters.push({ id: 'end', label: `Through ${range.end}` });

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
      <DateRangeField
        legend="Date range (UTC)"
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
      <HistoryResults events={events} query={query} range={range} ignoreAccents={ignoreAccents} />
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
    dateTime: '2026-03-06T08:15:00Z',
    event: 'Café guide draft approved',
    details: 'Maya approved Studio notes.',
  },
  {
    id: 'updated',
    dateTime: '2026-03-05T16:40:00Z',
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
