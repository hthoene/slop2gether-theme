import { useState, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, EmptyState, SearchField, Select } from '@slop2gether/react';
import { components } from '../../catalog/manifest.json';
import { ProgressDemo } from './progress';
import {
  ButtonDemo,
  DialogDemo,
  DisclosureDemo,
  EmptyStateDemo,
  SidebarDemo,
  TabsDemo,
} from './actions';
import { ActionMenuDemo } from './action-menu';
import { BadgeDemo } from './badge';
import { BreadcrumbsDemo } from './breadcrumbs';
import { CheckboxDemo, RadioDemo, SwitchDemo } from './choices';
import { DataTableDemo } from './data-table';
import { FieldDemo, FormFieldDemo } from './fields';
import { FileInputDemo } from './file-input';
import { NoticeDemo } from './notice';
import { PaginationDemo } from './pagination';
import { SearchFieldDemo } from './search-field';

type Example = { group: string; render: ComponentType; icon: string };

const examples: Record<string, Example> = {
  Button: {
    group: 'Actions',
    render: ButtonDemo,
    icon: 'M8 3v3 M3 8h3 M4 4l2 2 M9 9l12 5-5 2-2 5z',
  },
  ActionMenu: {
    group: 'Actions',
    render: ActionMenuDemo,
    icon: 'M3 5h18v14H3z M7 12h.2 M12 12h.2 M17 12h.2',
  },
  Switch: {
    group: 'Choices',
    render: SwitchDemo,
    icon: 'M8 6h8a6 6 0 0 1 0 12H8A6 6 0 0 1 8 6 M16 10a2 2 0 1 0 0 4 2 2 0 1 0 0-4',
  },
  Checkbox: { group: 'Choices', render: CheckboxDemo, icon: 'M4 4h16v16H4z M8 12l3 3 5-6' },
  TextField: {
    group: 'Fields',
    render: () => <FieldDemo type="TextField" />,
    icon: 'M5 8V5h14v3 M12 5v14 M9 19h6',
  },
  PasswordField: {
    group: 'Fields',
    render: () => <FieldDemo type="PasswordField" />,
    icon: 'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
  },
  SearchField: {
    group: 'Fields',
    render: SearchFieldDemo,
    icon: 'M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0 M15 15l6 6',
  },
  FileInput: {
    group: 'Fields',
    render: FileInputDemo,
    icon: 'M14 3H5v18h14V8z M14 3v5h5 M9 13h6 M9 17h4',
  },
  Textarea: {
    group: 'Fields',
    render: () => <FieldDemo type="Textarea" />,
    icon: 'M4 6h16M4 12h16M4 18h10',
  },
  Select: {
    group: 'Fields',
    render: () => <FieldDemo type="Select" />,
    icon: 'M4 5h16v14H4z M9 11l3 3 3-3',
  },
  Radio: {
    group: 'Choices',
    render: RadioDemo,
    icon: 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0 M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  },
  Breadcrumbs: {
    group: 'Navigation',
    render: BreadcrumbsDemo,
    icon: 'M3 12h3 M10 8l4 4-4 4 M18 12h3',
  },
  SidebarItem: { group: 'Navigation', render: SidebarDemo, icon: 'M3 5h18v14H3z M9 5v14' },
  Pagination: {
    group: 'Navigation',
    render: PaginationDemo,
    icon: 'M6 8l-4 4 4 4 M18 8l4 4-4 4 M10 9l2-1v8 M10 16h4',
  },
  Tabs: { group: 'Navigation', render: TabsDemo, icon: 'M3 19V5h8v4h10v10z M15 5h5' },
  FormField: { group: 'Fields', render: FormFieldDemo, icon: 'M3 4h9 M3 9h18v7H3z M3 20h9' },
  Dialog: { group: 'Actions', render: DialogDemo, icon: 'M3 4h18v16H3z M3 9h18 M13 16h4' },
  Disclosure: {
    group: 'Navigation',
    render: DisclosureDemo,
    icon: 'M4 5h16M8 10l4 4 4-4 M4 19h16',
  },
  Progress: {
    group: 'Feedback',
    render: ProgressDemo,
    icon: 'M6 8h12a4 4 0 0 1 0 8H6a4 4 0 0 1 0-8 M6 12h7',
  },
  EmptyState: {
    group: 'Feedback',
    render: EmptyStateDemo,
    icon: 'M3 14l4-9h10l4 9v5H3z M3 14h6l1 2h4l1-2h6',
  },
  Notice: {
    group: 'Feedback',
    render: NoticeDemo,
    icon: 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0 M12 8v.1 M12 12v4',
  },
  Badge: {
    group: 'Data',
    render: BadgeDemo,
    icon: 'M3 3h9l9 9-9 9-9-9z M8 7a1 1 0 1 0 0 2 1 1 0 0 0 0-2',
  },
  DataTable: {
    group: 'Data',
    render: DataTableDemo,
    icon: 'M3 4h18v16H3z M3 9h18 M3 14h18 M10 9v11',
  },
};

const cards = Object.entries(examples).flatMap(([name, example]) => {
  const component = components.find((entry) => entry.name === name);
  return component ? [{ ...component, ...example }] : [];
});
const groups = ['All', ...new Set(cards.map(({ group }) => group))];

function Icon({ path }: { path: string }) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}

function Header({ mode, change }: { mode: string; change: (mode: string) => void }) {
  return (
    <header className="bar">
      <div>
        <strong>Slop2gether</strong>
        <h1>Component gallery</h1>
      </div>
      <div className="segments" role="group" aria-label="Theme">
        <button aria-pressed={mode === 'keynote'} onClick={() => change('keynote')}>
          <Icon path="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z" />
          Keynote
        </button>
        <button aria-pressed={mode === 'daylight'} onClick={() => change('daylight')}>
          <Icon
            path={
              'M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0 ' +
              'M12 2v1m0 18v1M2 12h1m18 0h1M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1'
            }
          />
          Daylight
        </button>
      </div>
    </header>
  );
}

function Filters({ filter, change }: { filter: string; change: (group: string) => void }) {
  return (
    <div className="filters" role="group" aria-label="Filter components">
      {groups.map((group) => (
        <button key={group} aria-pressed={group === filter} onClick={() => change(group)}>
          {group}
        </button>
      ))}
    </div>
  );
}

type ResultsProps = { query: string; width: string; reset: number };

function Results({ query, width, reset }: ResultsProps) {
  const [filter, setFilter] = useState('All');
  const term = query.trim().toLowerCase();
  const matches = new Set(
    cards.filter(
      ({ name, useWhen, group }) =>
        (filter === 'All' || group === filter) &&
        (name.toLowerCase().includes(term) || useWhen.toLowerCase().includes(term)),
    ),
  );

  return (
    <>
      <div className="bar categories">
        <Filters filter={filter} change={setFilter} />
        <p role="status">
          {matches.size} of {cards.length} components
        </p>
      </div>
      {matches.size === 0 && (
        <EmptyState
          heading="No matching components"
          description="Try another search or category."
        />
      )}
      <div className="cards" data-width={width} key={reset}>
        {cards.map((card) => (
          <article key={card.name} hidden={!matches.has(card)}>
            <h2>
              <Icon path={card.icon} />
              {card.name}
            </h2>
            <p>{card.useWhen}</p>
            <card.render />
          </article>
        ))}
      </div>
    </>
  );
}

function Gallery() {
  const [mode, setMode] = useState('keynote');
  const [query, setQuery] = useState('');
  const [width, setWidth] = useState('auto');
  const [reset, setReset] = useState(0);

  return (
    <div data-s2g-theme={mode}>
      <main>
        <Header mode={mode} change={setMode} />
        <div className="bar tools">
          <SearchField
            aria-label="Search components by name or purpose"
            placeholder="Search by name or purpose"
            clearLabel="Clear component search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <div className="row">
            <Select
              aria-label="Maximum card width"
              value={width}
              onChange={(e) => setWidth(e.target.value)}
            >
              <option value="auto">Auto width</option>
              <option value="320">320 px</option>
              <option value="240">240 px</option>
            </Select>
            <Button onClick={() => setReset(reset + 1)}>
              <Icon path="M3 5v6h6 M3 11a9 9 0 1 1 2 7" />
              Reset all
            </Button>
          </div>
        </div>
        <Results query={query} width={width} reset={reset} />
      </main>
    </div>
  );
}

createRoot(document.getElementById('gallery')!).render(<Gallery />);
