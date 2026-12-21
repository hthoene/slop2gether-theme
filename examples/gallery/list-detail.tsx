import { useLayoutEffect, useRef, useState } from 'react';
import {
  Badge,
  Button,
  Card,
  DescriptionList,
  FormField,
  Highlight,
  SearchField,
  SettingRow,
  Stack,
  Switch,
} from '@slop2gether/react';
import { createHighlightMatcher } from '@slop2gether/theme/components/highlight.mjs';

type Workshop = {
  id: string;
  title: string;
  location: string;
  time: string;
  host: string;
  seats: number;
};

function WorkshopAvailability({ seats }: { seats: number }) {
  return (
    <Badge variant={seats ? 'success' : 'neutral'}>
      {seats ? `${seats} ${seats === 1 ? 'seat' : 'seats'} left` : 'Fully booked'}
    </Badge>
  );
}

function WorkshopDetails({ workshop }: { workshop: Workshop }) {
  return (
    <Card
      headingAs="h3"
      heading={workshop.title}
      style={{ '--s2g-card-background': 'var(--s2g-surface-raised)' }}
    >
      <Stack>
        <div>
          <WorkshopAvailability seats={workshop.seats} />
        </div>
        <DescriptionList
          items={[
            { id: 'time', label: 'When', value: workshop.time },
            { id: 'location', label: 'Where', value: workshop.location },
            { id: 'host', label: 'Instructor', value: workshop.host },
          ]}
        />
      </Stack>
    </Card>
  );
}

function useCompactLayout() {
  const container = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(true);

  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      setCompact(entry.contentRect.width < 560);
    });
    observer.observe(container.current!);
    return () => observer.disconnect();
  }, []);

  return { container, compact };
}

export function ListDetail({ workshops }: { workshops: Workshop[] }) {
  const { container, compact } = useCompactLayout();
  const [query, setQuery] = useState('');
  const [ignoreAccents, setIgnoreAccents] = useState(false);
  const [hideFullyBooked, setHideFullyBooked] = useState(false);
  const [selectedId, setSelectedId] = useState(workshops[0]?.id);
  const [open, setOpen] = useState(false);
  const current = useRef<HTMLButtonElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const wasShowingDetail = useRef(false);
  const focusRevealed = useRef(false);
  const terms = query.match(/\S+/g) ?? [];
  const matchers = terms.map((term) => createHighlightMatcher(term, { ignoreAccents }));
  const marking = { query: terms, ignoreAccents };
  const results = workshops.filter(({ title, location, host }) =>
    matchers.every(
      (matcher) => matcher.test(title) || matcher.test(location) || matcher.test(host),
    ),
  );
  const matches = hideFullyBooked ? results.filter(({ seats }) => seats > 0) : results;
  const allHidden = results.length > 0 && !matches.length;
  const selected = matches.find(({ id }) => id === selectedId) ?? matches[0];
  const showDetail = compact && open && !!selected;

  useLayoutEffect(() => {
    if (showDetail) back.current?.focus();
    else if (wasShowingDetail.current) current.current?.focus({ preventScroll: true });
    else if (focusRevealed.current) current.current?.focus();
    focusRevealed.current = false;
    wasShowingDetail.current = showDetail;
  }, [showDetail, hideFullyBooked]);

  return (
    <Stack ref={container} direction={compact ? 'column' : 'row'} align="stretch">
      <Stack hidden={showDetail} style={{ flex: compact ? 'auto' : '0 0 38%' }}>
        <FormField label="Find a workshop" hint="Search by title, location or instructor.">
          <SearchField
            placeholder="Try “Maya north”"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpen(false);
            }}
          />
        </FormField>
        <SettingRow label="Ignore accents">
          <Switch
            checked={ignoreAccents}
            onChange={(event) => {
              setIgnoreAccents(event.currentTarget.checked);
              setOpen(false);
            }}
          />
        </SettingRow>
        <SettingRow label="Hide fully booked">
          <Switch
            checked={hideFullyBooked}
            onChange={(event) => {
              setHideFullyBooked(event.currentTarget.checked);
              setOpen(false);
            }}
          />
        </SettingRow>
        <Stack
          gap="small"
          role="group"
          aria-label="Workshops"
          style={{ blockSize: '19rem', overflowY: 'auto', padding: 'var(--s2g-space-1)' }}
        >
          {!matches.length && (
            <div role="status">
              {allHidden
                ? 'The filter hides all matches because they’re fully booked.'
                : 'No workshops found.'}
            </div>
          )}
          {allHidden && (
            <Button
              onClick={() => {
                focusRevealed.current = true;
                setHideFullyBooked(false);
              }}
            >
              Show matches
            </Button>
          )}
          {matches.map((workshop) => (
            <Button
              key={workshop.id}
              ref={workshop === selected ? current : undefined}
              aria-current={workshop === selected || undefined}
              variant={workshop === selected ? 'primary' : 'secondary'}
              style={{
                flexShrink: 0,
                flexDirection: 'column',
                alignItems: 'stretch',
                gap: 'var(--s2g-space-1)',
                paddingBlock: 'var(--s2g-space-2)',
                borderRadius: 'var(--s2g-radius-md)',
                textAlign: 'start',
              }}
              onClick={() => {
                setSelectedId(workshop.id);
                setOpen(compact);
              }}
            >
              <Highlight {...marking}>{workshop.title}</Highlight>
              <span
                style={{
                  fontSize: 'var(--s2g-font-size-sm)',
                  fontWeight: 'var(--s2g-weight-normal)',
                }}
              >
                <Highlight {...marking}>{workshop.location}</Highlight>
                {' · '}
                <Highlight {...marking}>{workshop.host}</Highlight>
              </span>
              <WorkshopAvailability seats={workshop.seats} />
            </Button>
          ))}
        </Stack>
      </Stack>
      {selected && (!compact || showDetail) && (
        <Stack style={{ flex: 1 }} aria-live="polite">
          {compact && (
            <Button ref={back} onClick={() => setOpen(false)}>
              Back to workshops
            </Button>
          )}
          <WorkshopDetails workshop={selected} />
        </Stack>
      )}
    </Stack>
  );
}

const workshops = [
  {
    id: 'print',
    title: 'Block printing',
    location: 'North studio',
    time: 'Sat, 9 am',
    host: 'Maya Chen',
    seats: 4,
  },
  {
    id: 'macrame',
    title: 'Macramé',
    location: 'Café terrace',
    time: 'Sat, 9:30 am',
    host: 'Inés Ruiz',
    seats: 1,
  },
  {
    id: 'ink',
    title: 'Ink drawing',
    location: 'South studio',
    time: 'Sat, 10 am',
    host: 'Sam Rivera',
    seats: 0,
  },
  {
    id: 'photo',
    title: 'Street photography',
    location: 'Market square',
    time: 'Sat, 11 am',
    host: 'Leila Noor',
    seats: 6,
  },
  {
    id: 'paper',
    title: 'Paper folding',
    location: 'North studio',
    time: 'Sat, 1 pm',
    host: 'Avery Patel',
    seats: 3,
  },
  {
    id: 'clay',
    title: 'Clay modelling',
    location: 'West studio',
    time: 'Sat, 2 pm',
    host: 'Alex Kim',
    seats: 0,
  },
  {
    id: 'type',
    title: 'Letterpress',
    location: 'North studio',
    time: 'Sun, 9 am',
    host: 'Maya Chen',
    seats: 5,
  },
  {
    id: 'paint',
    title: 'Watercolour',
    location: 'South studio',
    time: 'Sun, 10 am',
    host: 'Sam Rivera',
    seats: 2,
  },
  {
    id: 'books',
    title: 'Bookbinding',
    location: 'West studio',
    time: 'Sun, 1 pm',
    host: 'Avery Patel',
    seats: 8,
  },
  {
    id: 'walk',
    title: 'Sketch walk',
    location: 'City park',
    time: 'Sun, 3 pm',
    host: 'Alex Kim',
    seats: 4,
  },
];

export function ListDetailDemo() {
  return <ListDetail workshops={workshops} />;
}
