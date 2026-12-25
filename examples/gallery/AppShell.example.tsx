import { useState } from 'react';
import {
  AppShell,
  Badge,
  Button,
  DescriptionList,
  EmptyState,
  PageHeader,
  ResizablePanels,
  SearchField,
  SidebarItem,
  Stack,
  Textarea,
} from '@slop2gether/react';
import type { Example } from './gallery';

const boats = [
  { id: 'heron', name: 'Heron', work: 'New planks below the waterline', berth: 'Shed A', due: 12 },
  { id: 'curlew', name: 'Curlew', work: 'Engine service', berth: 'Slipway', due: 20 },
  { id: 'teal', name: 'Teal', work: 'Mast varnish and new shrouds', berth: 'Shed B', due: 28 },
];
const parts = [
  { id: 'larch', name: 'Larch planks', stock: '14 of 20 left' },
  { id: 'bolts', name: 'Bronze bolts, 8 mm', stock: 'Order before Friday' },
];

function AppShellDemo() {
  const [view, setView] = useState('boats');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState('heron');
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(notes);
  const unsaved = boats.some(({ id }) => (notes[id] ?? '') !== (saved[id] ?? ''));
  const boat = boats.find(({ id }) => id === selectedId)!;
  const matches = boats.filter(({ name, work }) =>
    `${name} ${work}`.toLowerCase().includes(query.trim().toLowerCase()),
  );

  function link(id: string, label: string, count: number) {
    return (
      <SidebarItem
        href={`#yard-${id}`}
        aria-current={view === id ? 'page' : undefined}
        count={count}
        onClick={(event) => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          setView(id);
        }}
      >
        {label}
      </SidebarItem>
    );
  }

  return (
    <AppShell
      fill={view === 'boats'}
      style={{ '--s2g-app-shell-height': '30rem' }}
      header={
        <>
          <strong>Reed Lane Boatyard</strong>
          <SearchField
            aria-label="Search boats"
            placeholder="Boat or work"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setView('boats');
            }}
          />
          <Button disabled={!unsaved} onClick={() => setSaved(notes)}>
            Save notes
          </Button>
        </>
      }
      navigation={{
        label: 'Yard',
        dirty: unsaved,
        unsavedLabel: 'Unsaved notes',
        items: (
          <>
            {link('boats', 'Boats', boats.length)}
            {link('parts', 'Parts', parts.length)}
          </>
        ),
      }}
    >
      {view === 'parts' ? (
        <>
          <PageHeader heading="Parts" headingAs="h3" />
          <DescriptionList
            items={parts.map(({ id, name, stock }) => ({ id, label: name, value: stock }))}
          />
        </>
      ) : (
        <>
          <PageHeader heading="Boats" headingAs="h3" description="Three boats ashore in March" />
          <ResizablePanels firstLabel="Boats" secondLabel="Details" defaultSize={45}>
            <Stack gap="small">
              {matches.map(({ id, name }) => (
                <Button
                  key={id}
                  aria-pressed={id === selectedId}
                  variant={id === selectedId ? 'primary' : undefined}
                  onClick={() => setSelectedId(id)}
                >
                  {name}
                </Button>
              ))}
              {!matches.length && (
                <EmptyState
                  compact
                  headingAs="h4"
                  heading="No boat matches"
                  description="Search by boat name or work."
                />
              )}
            </Stack>
            <Stack>
              <strong>{boat.name}</strong>
              <DescriptionList
                items={[
                  { id: 'work', label: 'Work', value: boat.work },
                  { id: 'berth', label: 'Place', value: <Badge>{boat.berth}</Badge> },
                  { id: 'due', label: 'Back afloat', value: `${boat.due} March` },
                ]}
              />
              <label>
                Note for the crew
                <Textarea
                  rows={2}
                  value={notes[boat.id] ?? ''}
                  onChange={(event) => setNotes({ ...notes, [boat.id]: event.target.value })}
                />
              </label>
            </Stack>
          </ResizablePanels>
        </>
      )}
    </AppShell>
  );
}

export default {
  group: 'Layout',
  render: AppShellDemo,
  icon: 'M3 4h18v16H3z M3 9h18 M9 9v11',
} satisfies Example;
