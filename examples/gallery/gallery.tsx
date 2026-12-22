import { memo, useCallback, useLayoutEffect, useRef, useState, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { Button } from '@slop2gether/react/button';
import { Dialog } from '@slop2gether/react/dialog';
import { EmptyState } from '@slop2gether/react/empty-state';
import { IconButton } from '@slop2gether/react/icon-button';
import { LanguageProvider, type LanguageProviderProps } from '@slop2gether/react/language';
import { Notice } from '@slop2gether/react/notice';
import { SearchField } from '@slop2gether/react/search-field';
import { SegmentedControl } from '@slop2gether/react/segmented-control';
import { Select } from '@slop2gether/react/select';
import { SkipLink } from '@slop2gether/react/skip-link';
import { watchSystemTheme } from '@slop2gether/theme/modes/system.mjs';
import { components } from '../../catalog/manifest.json';
import { componentImportPaths } from '../../packages/theme/bin/format-imports.mjs';
import { examples } from './component-examples';
import { templateExamples } from './dist/examples';
import { loadLanguage } from './example-language';
import { FavoriteButton, FavoritesFilter, useFavorites } from './favorites';
import {
  CodeExamples,
  ExampleLinks,
  ComponentImports,
  codeText,
  exampleData,
  FavoriteImports,
  TemplateImports,
} from './component-imports';
import {
  AccentContext,
  accentStyle,
  GalleryAccent,
  type Accents,
  type GalleryTheme,
} from './gallery-accent';
import {
  ExampleView,
  holdPosition,
  holdSection,
  keepPosition,
  LoadFailure,
  part,
  usePart,
  type LazyExample,
} from './lazy-parts';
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

type Loaded = Pick<Template, 'render' | 'onReset'>;

/** The build keeps the module of a card separate and lists what the overview needs without it. */
export type LazyCard<T extends Loaded> = Omit<T, keyof Loaded> & {
  load: () => Promise<{ default: Loaded }>;
  resets?: boolean;
  /** Addresses inside the card, either complete or as a prefix. */
  links?: string[];
  /** The card reads the address itself. */
  routed?: boolean;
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

function lazyExample(card: Loaded | LazyCard<Loaded>): LazyExample {
  return part('load' in card ? card.load : async () => ({ default: card }));
}

function resolveComponents(names?: string[]) {
  return names?.flatMap((name) => componentsByName.get(name) ?? []);
}

const cards = [...componentCards, ...templateCards].map((card) => {
  const data = exampleData(card.name);
  const imports = resolveComponents(data.imports);
  const related = resolveComponents(data.related);
  const linkedBy = resolveComponents(data.linkedBy);
  const links =
    imports ?? templateCards.filter(({ name }) => exampleData(name).imports?.includes(card.name));
  const variables = new Set(data.variables);
  const variablesWithImports = new Set(variables);
  if (data.stylesheets) {
    const { direct, indirect } = data.stylesheets;
    for (const path of [...direct, ...indirect]) {
      const source = stylesheetCards.get(path);
      if (!source) continue;
      for (const name of exampleData(source.name).variables) variablesWithImports.add(name);
    }
  }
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
    routed: 'routed' in card && card.routed,
    addresses: ('links' in card && card.links) || [],
    resets: 'resets' in card && card.resets,
    searchText,
    exactTerms,
    example: lazyExample(card),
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

function searchableCode({ name }: Card, { enabled, language }: CodeSearch) {
  const code = enabled ? codeText.value?.[name] : undefined;
  return {
    HTML: (language !== 'React' && code?.HTML) || '',
    React: (language !== 'HTML' && code?.React) || '',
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

/** Find the cards behind an address that belongs to a view or section inside them. */
function cardsAtAddress() {
  const { hash } = location;
  if (hash.length < 2 || /^#(?:example|gallery)-/.test(hash)) return [];
  const owners = cards.filter((card) => card.addresses.some((start) => hash.startsWith(start)));
  return owners.length ? owners : cards.filter((card) => card.routed);
}

async function resetSavedState(card: Card) {
  if (card.resets) (await card.example.load()).onReset?.();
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
  const [addressed, setAddressed] = useState(cardsAtAddress);
  const code = usePart(codeText, codeSearch.enabled);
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
      setAddressed(cardsAtAddress);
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
    if (article) return holdPosition(article);
  }, [target, hidden]);

  return {
    query,
    setQuery,
    codeSearch,
    setCodeSearch,
    code,
    codeTerms: codeSearch.enabled && !variableMatches ? terms : [],
    filter,
    setFilter,
    matches,
    target,
    addressed,
    favorites,
    usage,
    visit,
    visitExample,
  };
}

const resetIcon = 'M3 5v6h6 M3 11a9 9 0 1 1 2 7';
const linkIcon =
  'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2 M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2';

type ExampleCardProps = {
  card: Card;
  filters: ReturnType<typeof useGalleryFilters>;
  direction: string;
};

function CardDetails({ card, filters }: Pick<ExampleCardProps, 'card' | 'filters'>) {
  const onVisit = (id: string) => filters.visitExample(card, id);
  const terms = filters.matches.has(card) ? filters.codeTerms : [];
  const code = searchableCode(card, filters.codeSearch);
  const codeMatches = {
    HTML: terms.filter((term) => code.HTML.includes(term)),
    React: terms.filter((term) => code.React.includes(term)),
  };

  return (
    <>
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
    </>
  );
}

function ExampleCard({ card, filters, direction }: ExampleCardProps) {
  const { favorites, target, matches, visit } = filters;
  const current = target === card;
  // Until a card comes close, it consists of its name and purpose. Hundreds of complete cards
  // would take several times as long to lay out as the example a visitor came for.
  const [shown, setShown] = useState(!!card.example.value);
  const show = useCallback(() => setShown(true), []);
  const [reset, setReset] = useState(0);
  const label = `Reset ${card.name} example`;
  function resetExample() {
    resetSavedState(card).then(
      () => setReset((count) => count + 1),
      // The card itself reports that it couldn’t load.
      () => {},
    );
  }
  function showAddress() {
    if (!filters.addressed.includes(card)) return;
    if (!card.routed) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    const article = document.getElementById(card.id);
    if (article) holdSection(article);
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
            {shown && <Icon path={card.icon} />}
            {card.name}
            {shown && <Icon path={linkIcon} />}
          </a>
        </h2>
        {shown && (
          <div className="row">
            <FavoriteButton name={card.name} state={favorites} />
            <IconButton label={label} title={label} onClick={resetExample}>
              <Icon path={resetIcon} />
            </IconButton>
          </div>
        )}
      </div>
      <p>{card.useWhen}</p>
      <div dir={direction}>
        <ExampleView
          name={card.name}
          example={card.example}
          reset={reset}
          wanted={current || filters.addressed.includes(card)}
          onShow={show}
          onReady={showAddress}
        />
      </div>
      {shown && <CardDetails card={card} filters={filters} />}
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
        <div ref={keepPosition} className="cards" data-width={width} key={reset}>
          {cards.map((card) => (
            <ExampleCard key={card.name} card={card} filters={filters} direction={direction} />
          ))}
        </div>
      </main>
    </>
  );
}

function ResetAllButton({ onConfirm }: { onConfirm: () => Promise<void> }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [failed, setFailed] = useState(false);

  async function confirmReset() {
    setFailed(false);
    try {
      await onConfirm();
      dialog.current?.close();
    } catch {
      setFailed(true);
    }
  }

  return (
    <>
      <Button
        aria-haspopup="dialog"
        onClick={() => {
          setFailed(false);
          dialog.current?.showModal();
        }}
      >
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
        {failed && (
          <Notice variant="error" role="alert" label="Couldn’t reset the examples">
            Some of them store data and need to load first. Check your connection and try again.
          </Notice>
        )}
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
  const [language, setLanguage] = useState('en');
  const [texts, setTexts] = useState<LanguageProviderProps>();
  const [width, setWidth] = useState('auto');
  const [reset, setReset] = useState(0);

  async function selectLanguage(value: string) {
    setTexts(await loadLanguage(value));
    setLanguage(value);
  }

  return (
    <>
      <div className="bar tools">
        {!filters.usage.variable && <GallerySearch filters={filters} />}
        {filters.code.failed && filters.codeSearch.enabled && (
          <LoadFailure what="the code for this search" onRetry={filters.code.retry} />
        )}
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
            value={language}
            onValueChange={(value) => void selectLanguage(value)}
            items={[
              { value: 'en', label: 'English' },
              { value: 'de', label: 'German' },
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
            onConfirm={async () => {
              await Promise.all(cards.map(resetSavedState));
              setReset((count) => count + 1);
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
      <LanguageProvider {...texts}>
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
