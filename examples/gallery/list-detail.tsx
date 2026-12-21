import { useLayoutEffect, useRef, useState } from 'react';
import {
  Badge,
  Button,
  Card,
  DescriptionList,
  FormField,
  SearchField,
  Stack,
} from '@slop2gether/react';

type Workshop = {
  id: string;
  title: string;
  location: string;
  time: string;
  host: string;
  seats: number;
};

function WorkshopDetails({ workshop }: { workshop: Workshop }) {
  return (
    <Card
      headingAs="h3"
      heading={workshop.title}
      style={{ '--s2g-card-background': 'var(--s2g-surface-raised)' }}
    >
      <Stack>
        <div>
          <Badge variant={workshop.seats ? 'success' : 'neutral'}>
            {workshop.seats
              ? `${workshop.seats} ${workshop.seats === 1 ? 'seat' : 'seats'} left`
              : 'Fully booked'}
          </Badge>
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
  const [selectedId, setSelectedId] = useState(workshops[0]?.id);
  const [open, setOpen] = useState(false);
  const current = useRef<HTMLButtonElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const wasShowingDetail = useRef(false);
  const term = query.trim().toLowerCase();
  const matches = workshops.filter(({ title, location }) =>
    `${title} ${location}`.toLowerCase().includes(term),
  );
  const selected = matches.find(({ id }) => id === selectedId) ?? matches[0];
  const showDetail = compact && open && !!selected;

  useLayoutEffect(() => {
    if (showDetail) back.current?.focus();
    else if (wasShowingDetail.current) current.current?.focus({ preventScroll: true });
    wasShowingDetail.current = showDetail;
  }, [showDetail]);

  return (
    <Stack ref={container} direction={compact ? 'column' : 'row'} align="stretch">
      <Stack hidden={showDetail} style={{ flex: compact ? 'auto' : '0 0 38%' }}>
        <FormField label="Find a workshop">
          <SearchField
            placeholder="Title or location"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpen(false);
            }}
          />
        </FormField>
        <Stack
          gap="small"
          role="group"
          aria-label="Workshops"
          style={{ blockSize: '14rem', overflowY: 'auto', padding: 'var(--s2g-space-1)' }}
        >
          {!matches.length && <div role="status">No workshops found.</div>}
          {matches.map((workshop) => (
            <Button
              key={workshop.id}
              ref={workshop === selected ? current : undefined}
              aria-current={workshop === selected || undefined}
              variant={workshop === selected ? 'primary' : 'secondary'}
              style={{ flexShrink: 0, justifyContent: 'start', textAlign: 'start' }}
              onClick={() => {
                setSelectedId(workshop.id);
                setOpen(compact);
              }}
            >
              {workshop.title}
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
