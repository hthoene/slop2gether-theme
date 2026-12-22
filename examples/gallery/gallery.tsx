import { memo, useLayoutEffect, useRef, useState, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Button,
  Dialog,
  EmptyState,
  IconButton,
  SearchField,
  SegmentedControl,
  Select,
  SkipLink,
} from '@slop2gether/react';
import { LanguageProvider, type LanguageProviderProps } from '@slop2gether/react/language';
import { watchSystemTheme } from '@slop2gether/theme/modes/system.mjs';
import { components } from '../../catalog/manifest.json';
import { componentImportPaths } from '../../packages/theme/bin/format-imports.mjs';
import { FavoriteButton, FavoritesFilter, useFavorites } from './favorites';
import {
  CodeExamples,
  ExampleLinks,
  ComponentImports,
  exampleData,
  FavoriteImports,
  TemplateImports,
} from './component-imports';
import { ProgressDemo } from './progress';
import { ButtonDemo, DisclosureDemo, EmptyStateDemo, SidebarDemo } from './actions';
import { TabsDemo } from './tabs';
import { ActionMenuDemo } from './action-menu';
import { BadgeDemo } from './badge';
import { BreadcrumbsDemo } from './breadcrumbs';
import { CardDemo } from './card';
import { CheckboxDemo, RadioDemo, SegmentedControlDemo, SwitchDemo } from './choices';
import { SliderDemo } from './slider';
import { DialogDemo } from './dialog';
import { DataTableDemo } from './data-table';
import { FieldDemo, FormFieldDemo } from './fields';
import { ErrorSummaryDemo } from './error-summary';
import { FileInputDemo } from './file-input';
import { NoticeDemo } from './notice';
import { PaginationDemo } from './pagination';
import { SearchFieldDemo } from './search-field';
import {
  AccentContext,
  accentStyle,
  GalleryAccent,
  type Accents,
  type GalleryTheme,
} from './gallery-accent';
import { ThemePreview } from './theme-preview';
import { ThemeVariables, type VariableFilter } from './theme-variables';

export type Example = { group: string; render: ComponentType; icon: string; fullWidth?: boolean };
export type Template = Omit<Example, 'group'> & {
  name: string;
  order?: number;
  selector: string;
  useWhen: string;
  onReset?: () => void;
};

declare const extraExamples: Record<string, Example>;
declare const templateExamples: (Template & { id: string })[];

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
  Slider: {
    group: 'Choices',
    render: SliderDemo,
    icon: 'M3 12h8 M19 12h2 M11 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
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
  SegmentedControl: {
    group: 'Choices',
    render: SegmentedControlDemo,
    icon: 'M6 6h12a4 4 0 0 1 4 4v4a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4v-4a4 4 0 0 1 4-4 M9 6v12 M15 6v12',
  },
  Breadcrumbs: {
    fullWidth: true,
    group: 'Navigation',
    render: BreadcrumbsDemo,
    icon: 'M3 12h3 M10 8l4 4-4 4 M18 12h3',
  },
  SidebarItem: { group: 'Navigation', render: SidebarDemo, icon: 'M3 5h18v14H3z M9 5v14' },
  Pagination: {
    fullWidth: true,
    group: 'Navigation',
    render: PaginationDemo,
    icon: 'M6 8l-4 4 4 4 M18 8l4 4-4 4 M10 9l2-1v8 M10 16h4',
  },
  Tabs: {
    fullWidth: true,
    group: 'Navigation',
    render: TabsDemo,
    icon: 'M3 19V5h8v4h10v10z M15 5h5',
  },
  FormField: { group: 'Fields', render: FormFieldDemo, icon: 'M3 4h9 M3 9h18v7H3z M3 20h9' },
  ErrorSummary: {
    group: 'Fields',
    render: ErrorSummaryDemo,
    icon: 'M4 5v8 M4 17v.5 M9 5h11 M9 11h11 M9 17h8',
  },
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
  Card: {
    group: 'Layout',
    render: CardDemo,
    icon: 'M3 4h18v16H3z M7 8h6 M7 12h10 M7 16h4',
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
  ...extraExamples,
};

const componentCards = Object.entries(examples).flatMap(([name, example]) => {
  const component = components.find((entry) => entry.name === name);
  const id = 'example-' + name.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
  return component ? [{ ...component, ...example, id }] : [];
});
const componentsByName = new Map(componentCards.map((card) => [card.name, card]));
const stylesheetCards = new Map<string, { name: string; id: string }>();
for (const { name, id } of componentCards) {
  const stylesheets = exampleData(name).stylesheets;
  if (stylesheets) stylesheetCards.set(stylesheets.stylesheet, { name, id });
}
const templateCards = templateExamples
  .map((template) => ({ ...template, group: 'Templates' }))
  .sort((a, b) => (a.order ?? Number.MAX_VALUE) - (b.order ?? Number.MAX_VALUE));

function resolveComponents(names?: string[]) {
  return names?.flatMap((name) => componentsByName.get(name) ?? []);
}

const cards = [...componentCards, ...templateCards].map((card) => {
  const example = exampleData(card.name);
  const imports = resolveComponents(example.imports);
  const related = resolveComponents(example.related);
  const linkedBy = resolveComponents(example.linkedBy);
  const links =
    imports ?? templateCards.filter(({ name }) => exampleData(name).imports?.includes(card.name));
  const variables = new Set(example.variables.map(({ name }) => name));
  const variablesWithImports = new Set(variables);
  if (example.stylesheets) {
    const { direct, indirect } = example.stylesheets;
    for (const path of [...direct, ...indirect]) {
      const source = stylesheetCards.get(path);
      if (!source) continue;
      for (const { name } of exampleData(source.name).variables) variablesWithImports.add(name);
    }
  }
  const code = {
    HTML: example.html.join(' ').toLowerCase(),
    React: example.react.join(' ').toLowerCase(),
  };
  const names = ('aliases' in card && card.aliases) || [];
  const exactTerms =
    'spec' in card
      ? [`${card.name}Props`.toLowerCase(), ...Object.values(componentImportPaths(card.spec))]
      : [];
  const searchText = [card.name, ...names, card.selector, card.useWhen, ...variables]
    .join(' ')
    .toLowerCase();
  return {
    ...card,
    searchText,
    exactTerms,
    code,
    variables,
    variablesWithImports,
    links,
    imports,
    related,
    linkedBy,
  };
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
    <header id="gallery-overview" tabIndex={-1} className="bar">
      <div>
        <strong>Slop2gether</strong>
        <h1>Component gallery</h1>
      </div>
      <SegmentedControl
        label="Theme"
        value={mode}
        onValueChange={change}
        items={[
          {
            value: 'keynote',
            label: (
              <>
                <Icon path="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z" />
                Keynote
              </>
            ),
          },
          {
            value: 'daylight',
            label: (
              <>
                <Icon
                  path={
                    'M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0 ' +
                    'M12 2v1m0 18v1M2 12h1m18 0h1M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1'
                  }
                />
                Daylight
              </>
            ),
          },
          {
            value: 'system',
            label: (
              <>
                <Icon path="M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM12 17v4m-4 0h8" />
                System
              </>
            ),
          },
        ]}
      />
    </header>
  );
}

function Filters({ filter, change }: { filter: string; change: (group: string) => void }) {
  return (
    <div className="filters" role="group" aria-label="Filter examples">
      {groups.map((group) => (
        <button key={group} aria-pressed={group === filter} onClick={() => change(group)}>
          {group}
        </button>
      ))}
    </div>
  );
}

type Card = (typeof cards)[number];

function indexVariableExamples(usage: VariableFilter['usage']) {
  const index = new Map<string, Set<Card>>();
  for (const card of cards) {
    for (const name of card[usage]) {
      const uses = index.get(name) ?? new Set<Card>();
      uses.add(card);
      index.set(name, uses);
    }
  }
  return index;
}

const variableExamples = {
  variables: indexVariableExamples('variables'),
  variablesWithImports: indexVariableExamples('variablesWithImports'),
};

function examplesFor({ name, usage }: VariableFilter) {
  return variableExamples[usage].get(name);
}

function searchTerms(query: string) {
  return query.toLowerCase().match(/\S+/g) ?? [];
}

type CodeSearch = { enabled: boolean; language: string };

function searchableCode({ code }: Card, { enabled, language }: CodeSearch) {
  return {
    HTML: enabled && (language === 'Both' || language === 'HTML') ? code.HTML : '',
    React: enabled && (language === 'Both' || language === 'React') ? code.React : '',
  };
}

function matchesSearch(card: Card, terms: string[], search: CodeSearch) {
  const { HTML, React } = searchableCode(card, search);
  return terms.every(
    (term) =>
      card.searchText.includes(term) ||
      card.exactTerms.includes(term) ||
      HTML.includes(term) ||
      React.includes(term),
  );
}

function linkedCard() {
  return cards.find(({ id }) => id === location.hash.slice(1));
}

function useVariableExamples() {
  const [variable, setVariable] = useState<VariableFilter>();
  const origin = useRef<HTMLButtonElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const variableMatches = variable && examplesFor(variable);

  function show(filter: VariableFilter, button: HTMLButtonElement) {
    origin.current = button;
    setVariable(filter);
  }

  useLayoutEffect(() => {
    if (variable) {
      back.current?.focus();
      back.current?.scrollIntoView({ block: 'center' });
    } else if (origin.current) {
      origin.current.focus({ preventScroll: true });
      origin.current.scrollIntoView({ block: 'center' });
    }
  }, [variable]);

  return { variable, setVariable, variableMatches, show, back };
}

type ExampleVisit = {
  previous?: ExampleVisit;
  source: Card;
  destinationId: string;
  variable?: VariableFilter;
  filter: string;
  query: string;
  codeSearch: CodeSearch;
  only: boolean;
};

function useGalleryFilters() {
  const [query, setQuery] = useState('');
  const [codeSearch, setCodeSearch] = useState({ enabled: false, language: 'Both' });
  const [filter, setFilter] = useState('All');
  const [target, setTarget] = useState(linkedCard);
  const [visit, setVisit] = useState<ExampleVisit>();
  const usage = useVariableExamples();
  const { variableMatches, setVariable } = usage;
  const favorites = useFavorites(cards);
  const { names, only, setOnly } = favorites;
  const terms = searchTerms(query);
  const matches =
    variableMatches ??
    new Set(
      cards.filter(
        (card) =>
          (filter === 'All' || card.group === filter) &&
          (!only || names.has(card.name)) &&
          matchesSearch(card, terms, codeSearch),
      ),
    );
  const hidden = target && !matches.has(target);

  function visitExample(source: Card, destinationId: string) {
    if (visit?.destinationId === source.id && visit.source.id === destinationId) return;
    history.replaceState(history.state, '', '#' + source.id);
    const previous = visit?.destinationId === source.id ? visit : undefined;
    setVisit({
      source,
      destinationId,
      filter,
      query,
      codeSearch,
      only,
      variable: usage.variable,
      previous,
    });
  }

  useLayoutEffect(() => {
    function followLink() {
      const card = linkedCard();
      setTarget(card);
      if (card?.id !== visit?.destinationId) {
        setVisit(card === visit?.source ? visit?.previous : undefined);
      }
      if (!card || variableMatches?.has(card)) return;
      if (card === visit?.source) {
        setVariable(visit.variable);
        setFilter(visit.filter);
        setQuery(visit.query);
        setCodeSearch(visit.codeSearch);
        setOnly(visit.only && names.has(card.name));
        return;
      }
      setVariable(undefined);
      if (!names.has(card.name)) setOnly(false);
      setFilter((group) => (group === card.group ? group : 'All'));
      setQuery((text) => (matchesSearch(card, searchTerms(text), codeSearch) ? text : ''));
    }

    window.addEventListener('hashchange', followLink);
    return () => window.removeEventListener('hashchange', followLink);
  }, [variableMatches, codeSearch, names, setOnly, setVariable, visit]);

  useLayoutEffect(() => {
    if (!target) return;
    if (hidden) {
      history.replaceState(history.state, '', location.href.split('#')[0]);
      setTarget(undefined);
      return;
    }
    const article = document.getElementById(target.id);
    article?.focus({ preventScroll: true });
    article?.scrollIntoView();
  }, [target, hidden]);

  return {
    query,
    setQuery,
    codeSearch,
    setCodeSearch,
    codeTerms: codeSearch.enabled && !variableMatches ? terms : [],
    filter,
    setFilter,
    matches,
    target,
    favorites,
    usage,
    visit,
    visitExample,
  };
}

const resetIcon = 'M3 5v6h6 M3 11a9 9 0 1 1 2 7';

type ExampleCardProps = {
  card: Card;
  filters: ReturnType<typeof useGalleryFilters>;
  direction: string;
};

function ExampleCard({ card, filters, direction }: ExampleCardProps) {
  const { favorites, target, matches, visit, visitExample } = filters;
  const onVisit = (id: string) => visitExample(card, id);
  const current = target === card;
  const terms = matches.has(card) ? filters.codeTerms : [];
  const code = searchableCode(card, filters.codeSearch);
  const codeMatches = {
    HTML: terms.filter((term) => code.HTML.includes(term)),
    React: terms.filter((term) => code.React.includes(term)),
  };
  const [reset, setReset] = useState(0);
  const label = `Reset ${card.name} example`;
  function resetExample() {
    if ('onReset' in card) card.onReset?.();
    setReset(reset + 1);
  }

  return (
    <article
      id={card.id}
      tabIndex={-1}
      hidden={!matches.has(card)}
      data-full-width={card.fullWidth}
    >
      {current && visit?.destinationId === card.id && (
        <a className="template-back" href={'#' + visit.source.id}>
          ← Back to {visit.source.name}
        </a>
      )}
      <div className="example-heading">
        <h2>
          <a
            href={'#' + card.id}
            title={`Link to ${card.name} example`}
            aria-current={current ? 'location' : undefined}
          >
            <Icon path={card.icon} />
            {card.name}
            <Icon
              path={
                'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2 ' +
                'M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2'
              }
            />
          </a>
        </h2>
        <div className="row">
          <FavoriteButton name={card.name} state={favorites} />
          <IconButton label={label} title={label} onClick={resetExample}>
            <Icon path={resetIcon} />
          </IconButton>
        </div>
      </div>
      <p>{card.useWhen}</p>
      <div dir={direction}>
        <card.render key={reset} />
      </div>
      <ExampleLinks
        name={card.name}
        links={card.links}
        related={card.related}
        linkedBy={card.linkedBy}
        onVisit={onVisit}
      />
      {card.imports && card.imports.length > 0 && (
        <TemplateImports name={card.name} components={card.imports} />
      )}
      {'spec' in card ? (
        <ComponentImports
          name={card.name}
          spec={card.spec}
          codeMatches={codeMatches}
          stylesheetCards={stylesheetCards}
          onVisit={onVisit}
        />
      ) : (
        <CodeExamples name={card.name} codeMatches={codeMatches} />
      )}
    </article>
  );
}

type ResultsProps = {
  filters: ReturnType<typeof useGalleryFilters>;
  width: string;
  direction: string;
  reset: number;
};

function Results({ filters, width, direction, reset }: ResultsProps) {
  const { filter, setFilter, matches, favorites, usage } = filters;
  const { variable, setVariable, back } = usage;
  return (
    <>
      <div className="bar categories">
        {variable ? (
          <Button ref={back} onClick={() => setVariable(undefined)}>
            Back to variables
          </Button>
        ) : (
          <Filters filter={filter} change={setFilter} />
        )}
        <p role="status">
          {variable ? (
            <>
              {matches.size} {matches.size === 1 ? 'example uses' : 'examples use'}{' '}
              <code>{variable.name}</code>{' '}
              {variable.usage === 'variables' ? 'directly' : 'directly or through CSS imports'}
            </>
          ) : (
            <>
              {matches.size} of {cards.length} examples
            </>
          )}
        </p>
      </div>
      <main id="gallery-results" tabIndex={-1}>
        {matches.size === 0 &&
          (favorites.only && !favorites.names.size ? (
            <EmptyState
              heading="No favorites yet"
              description="Turn off Favorites and star a component or template to save it here."
            />
          ) : (
            <EmptyState
              heading="No matching examples"
              description={
                favorites.only
                  ? 'Try another search or category, or turn off Favorites.'
                  : 'Try another search or category.'
              }
            />
          ))}
        <div className="cards" data-width={width} key={reset}>
          {cards.map((card) => (
            <ExampleCard key={card.name} card={card} filters={filters} direction={direction} />
          ))}
        </div>
      </main>
    </>
  );
}

function ResetAllButton({ onConfirm }: { onConfirm: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);

  function confirmReset() {
    dialog.current?.close();
    onConfirm();
  }

  return (
    <>
      <Button aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        <Icon path={resetIcon} />
        Reset all
      </Button>
      <Dialog ref={dialog} aria-labelledby="reset-title" aria-describedby="reset-description">
        <h2 className="s2g-dialog-title" id="reset-title">
          Reset all examples?
        </h2>
        <p className="s2g-dialog-description" id="reset-description">
          You’ll lose your edits to every example, including hidden ones. This can’t be undone.
        </p>
        <div className="s2g-dialog-actions">
          <Button onClick={() => dialog.current?.close()}>Cancel</Button>
          <Button variant="destructive" onClick={confirmReset}>
            Reset all
          </Button>
        </div>
      </Dialog>
    </>
  );
}

function GallerySearch({ filters }: Pick<ResultsProps, 'filters'>) {
  const { enabled, language } = filters.codeSearch;
  const formats = language === 'Both' ? 'HTML and React' : language;
  return (
    <div className="row gallery-search">
      <SearchField
        aria-label={
          enabled
            ? `Search examples by name, import path, props type, purpose, CSS class, CSS variable or ${formats} code`
            : 'Search examples by name, import path, props type, purpose, CSS class or CSS variable'
        }
        placeholder="Name, import path, props type, purpose, CSS class or variable"
        clearLabel="Clear example search"
        value={filters.query}
        onChange={(event) => filters.setQuery(event.target.value)}
      />
      <Button
        aria-pressed={enabled}
        variant={enabled ? 'primary' : 'secondary'}
        title={`Also search ${formats} code examples`}
        onClick={() => filters.setCodeSearch({ enabled: !enabled, language })}
      >
        Include code
      </Button>
      {enabled && (
        <SegmentedControl
          label="Code search language"
          items={[
            { value: 'Both', label: 'Both' },
            { value: 'HTML', label: 'HTML' },
            { value: 'React', label: 'React' },
          ]}
          value={language}
          onValueChange={(value) => filters.setCodeSearch({ enabled, language: value })}
        />
      )}
      <FavoritesFilter state={filters.favorites} />
    </div>
  );
}

const GalleryExamples = memo(function GalleryExamples({ theme }: { theme: GalleryTheme }) {
  const filters = useGalleryFilters();
  const [direction, setDirection] = useState('ltr');
  const [language, setLanguage] = useState<LanguageProviderProps>();
  const [width, setWidth] = useState('auto');
  const [reset, setReset] = useState(0);

  async function selectLanguage(value: string) {
    // The list of all texts needs every component, so it loads on demand.
    setLanguage(value === 'test' ? (await import('./test-language')).testLanguage : undefined);
  }

  return (
    <>
      <div className="bar tools">
        {!filters.usage.variable && <GallerySearch filters={filters} />}
        <div className="row">
          <SegmentedControl
            label="Example text direction"
            value={direction}
            onValueChange={setDirection}
            items={[
              { value: 'ltr', label: 'LTR' },
              { value: 'rtl', label: 'RTL' },
            ]}
          />
          <SegmentedControl
            label="Built-in example texts"
            value={language ? 'test' : 'en'}
            onValueChange={(value) => void selectLanguage(value)}
            items={[
              { value: 'en', label: 'English' },
              { value: 'test', label: 'Test language' },
            ]}
          />
          <Select
            aria-label="Maximum card width"
            value={width}
            onChange={(e) => setWidth(e.target.value)}
          >
            <option value="auto">Auto width</option>
            <option value="320">320 px</option>
            <option value="240">240 px</option>
          </Select>
          <ResetAllButton
            onConfirm={() => {
              for (const card of templateCards) card.onReset?.();
              setReset(reset + 1);
            }}
          />
        </div>
      </div>
      <div hidden={!!filters.usage.variable}>
        <FavoriteImports cards={filters.favorites.selected} />
        <ThemeVariables
          favorites={filters.favorites.selected.filter(({ name }) => componentsByName.has(name))}
          countExamples={(filter) => examplesFor(filter)?.size ?? 0}
          onShow={filters.usage.show}
        />
        <ThemePreview theme={theme} reset={reset} />
      </div>
      <LanguageProvider {...language}>
        <Results filters={filters} width={width} direction={direction} reset={reset} />
      </LanguageProvider>
    </>
  );
});

function Gallery() {
  const [mode, setMode] = useState('keynote');
  const [systemTheme, setSystemTheme] = useState<GalleryTheme>('keynote');
  const [accents, setAccents] = useState<Accents>({});
  const theme = mode === 'keynote' || mode === 'daylight' ? mode : systemTheme;

  useLayoutEffect(() => {
    if (mode === 'system') return watchSystemTheme(setSystemTheme);
  }, [mode]);

  return (
    <div data-s2g-theme={theme} style={accentStyle(accents[theme])}>
      <SkipLink href="#gallery-results">Skip to examples</SkipLink>
      <div className="gallery-layout">
        <Header mode={mode} change={setMode} />
        {(['keynote', 'daylight'] as const).map((name) => (
          <div key={name} hidden={theme !== name}>
            <GalleryAccent
              theme={name}
              value={accents[name]}
              resetIcon={<Icon path={resetIcon} />}
              onChange={(value) => setAccents({ ...accents, [name]: value })}
            />
          </div>
        ))}
        <AccentContext.Provider value={accents}>
          <GalleryExamples theme={theme} />
        </AccentContext.Provider>
      </div>
    </div>
  );
}

createRoot(document.getElementById('gallery')!).render(<Gallery />);
