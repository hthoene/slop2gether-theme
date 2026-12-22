import { useId, useState } from 'react';
import { Checkbox } from '@slop2gether/react/checkbox';
import { CodeBlock } from '@slop2gether/react/code-block';
import { Combobox } from '@slop2gether/react/combobox';
import { CopyButton } from '@slop2gether/react/copy-button';
import { Disclosure, type DisclosureProps } from '@slop2gether/react/disclosure';
import { Highlight } from '@slop2gether/react/highlight';
import { SearchField } from '@slop2gether/react/search-field';
import { SegmentedControl } from '@slop2gether/react/segmented-control';
import { Stack } from '@slop2gether/react/stack';
import { catalogExamples, exampleCode, exampleDetails } from './dist/examples';
import { LoadFailure, part, usePart, type Part } from './lazy-parts';
import { formatComponentImports } from '../../packages/theme/bin/format-imports.mjs';

type CSSVariable = {
  name: string;
  values: { scope: string; conditions: string[]; value: string }[];
};

type StylesheetLinks = { direct: string[]; indirect: string[] };

export type ExampleIndex = {
  snippets: Record<'HTML' | 'React', number>;
  variables: string[];
  imports?: string[];
  related?: string[];
  linkedBy?: string[];
  stylesheets?: StylesheetLinks & { stylesheet: string };
  importedBy?: StylesheetLinks;
};

export type ExampleDetails = {
  html: string[];
  react: string[];
  reactFiles?: string[];
  variables: CSSVariable[];
};

export const codeText = part(exampleCode);

export function exampleData(name: string) {
  return catalogExamples[name];
}

const details = new Map<string, Part<ExampleDetails>>();

function useDetails(name: string, open: boolean) {
  const source = details.get(name) ?? part(exampleDetails[name]);
  details.set(name, source);
  return usePart(source, open);
}

function VariableRow({
  component,
  variable: { name, values },
  terms,
}: {
  component: string;
  variable: CSSVariable;
  terms: string[];
}) {
  return (
    <li>
      <div>
        <code>
          <Highlight query={terms}>{name}</Highlight>
        </code>
        {!values.length && <p>No CSS default</p>}
        {values.map(({ scope, conditions, value }, index) => (
          <p key={index}>
            {[scope, ...conditions].join(' ')}:{' '}
            <code>
              <Highlight query={terms}>{value}</Highlight>
            </code>
          </p>
        ))}
      </div>
      <CopyButton
        text={name}
        aria-label={`Copy ${name} for ${component}`}
        errorMessage="Copy failed"
      />
    </li>
  );
}

const variableScopes = [
  { value: 'all', label: 'All' },
  { value: 'component', label: 'Component' },
  { value: 'theme', label: 'Theme' },
];

function filterVariables(
  variables: CSSVariable[],
  component: string,
  scope: string,
  terms: string[],
  differencesOnly: boolean,
) {
  if (scope === 'all' && !differencesOnly && !terms.length) return variables;
  return variables.filter(({ name, values }) => {
    if (differencesOnly) {
      const keynote = values.find((entry) => entry.scope === 'Keynote');
      const daylight = values.find((entry) => entry.scope === 'Daylight');
      if (!keynote || !daylight || keynote.value === daylight.value) return false;
    } else if (scope !== 'all') {
      const own = !values.length || values.some((entry) => entry.scope === component);
      if (scope !== (own ? 'component' : 'theme')) return false;
    }
    if (!terms.length) return true;
    const text = [name, ...values.map(({ value }) => value)].join(' ').toLowerCase();
    return terms.every((term) => text.includes(term));
  });
}

function ComponentVariables({ name }: { name: string }) {
  const { length: count } = exampleData(name).variables;
  const [open, setOpen] = useState(false);
  const { value: { variables } = { variables: undefined }, failed, retry } = useDetails(name, open);
  const [scope, setScope] = useState('all');
  const [differencesOnly, setDifferencesOnly] = useState(false);
  const [query, setQuery] = useState('');
  const terms = query.toLowerCase().match(/\S+/g) ?? [];
  const matches = filterVariables(variables ?? [], name, scope, terms, differencesOnly);
  const emptyMessage = differencesOnly
    ? 'No matching differences. Try another search or turn off “Differences only”.'
    : 'No matches. Try another scope, name or value.';

  return (
    <Disclosure
      className="component-variables"
      summary={`CSS variables & defaults (${count})`}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      {!count && <p>No public CSS variables found for {name}.</p>}
      {failed && <LoadFailure what="the CSS variables" onRetry={retry} />}
      {open && count > 0 && !variables && !failed && <p role="status">Loading CSS variables…</p>}
      {open && variables && count > 0 && (
        <Stack gap="small">
          <SegmentedControl
            label={`CSS variable scope for ${name}`}
            items={variableScopes}
            value={scope}
            onValueChange={(value) => {
              setScope(value);
              if (value === 'component') setDifferencesOnly(false);
            }}
          />
          <div className="row">
            <SearchField
              aria-label={`Search ${name} CSS variables by name or value`}
              placeholder="Name or value"
              clearLabel={`Clear ${name} variable search`}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <label className="s2g-choice">
              <Checkbox
                aria-label={`Differences only for ${name} between Keynote and Daylight`}
                disabled={scope === 'component'}
                checked={differencesOnly}
                onChange={(event) => setDifferencesOnly(event.currentTarget.checked)}
              />
              Differences only
            </label>
            <p role="status" style={{ marginBlockStart: 0 }}>
              {matches.length} of {count} {count === 1 ? 'variable' : 'variables'}
            </p>
          </div>
          {!matches.length && <p>{emptyMessage}</p>}
          <ul aria-label={`CSS variables for ${name}`}>
            {matches.map((variable) => (
              <VariableRow key={variable.name} component={name} variable={variable} terms={terms} />
            ))}
          </ul>
        </Stack>
      )}
    </Disclosure>
  );
}

type CodeExamplesProps = {
  name: string;
  codeMatches: { HTML: string[]; React: string[] };
};

type LinkRowProps = {
  links: { name: string; id?: string }[];
  onVisit: (id: string) => void;
};

function LinkRow({ links, onVisit }: LinkRowProps) {
  return (
    <div className="row">
      {links.map(({ name, id }) =>
        id ? (
          <a
            key={id}
            href={'#' + id}
            onClick={(event) => {
              if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) onVisit(id);
            }}
          >
            {name}
          </a>
        ) : (
          <span key={name}>{name}</span>
        ),
      )}
    </div>
  );
}

type ExampleLinksProps = LinkRowProps & {
  name: string;
  related?: LinkRowProps['links'];
  linkedBy?: LinkRowProps['links'];
};

export function ExampleLinks({ name, links, related, linkedBy, onVisit }: ExampleLinksProps) {
  const isTemplate = !!catalogExamples[name].imports;
  const label = isTemplate ? `Components used in ${name}` : `Templates using ${name}`;

  function group(title: string, items?: LinkRowProps['links'], ariaLabel = title) {
    if (!items?.length) return null;
    return (
      <nav className="template-components" aria-label={ariaLabel}>
        <strong>{title}</strong>
        <LinkRow links={items} onVisit={onVisit} />
      </nav>
    );
  }

  return (
    <>
      {group(`Catalog links from ${name}`, related)}
      {group(`Catalog links to ${name}`, linkedBy)}
      {group(isTemplate ? 'Components used' : 'Used in templates', links, label)}
    </>
  );
}

type StylesheetProps = {
  name: string;
  stylesheetCards: Map<string, { name: string; id: string }>;
  onVisit: (id: string) => void;
};

function StylesheetGroups({ name, stylesheetCards, onVisit }: StylesheetProps) {
  const { stylesheets, importedBy } = exampleData(name);
  if (!stylesheets || !importedBy) return null;

  function group(label: string, links: LinkRowProps['links']) {
    if (!links.length) return null;
    return (
      <div className="stylesheet-imports" role="group" aria-label={`${label} for ${name}`}>
        <strong>{label}</strong>
        <LinkRow links={links} onVisit={onVisit} />
      </div>
    );
  }

  const files = (paths: string[]) =>
    paths.map((path) => ({
      name: path.replace(/^components\//, ''),
      id: stylesheetCards.get(path)?.id,
    }));
  const importers = (paths: string[]) => paths.flatMap((path) => stylesheetCards.get(path) ?? []);
  return (
    <>
      {group('Direct CSS imports', files(stylesheets.direct))}
      {group('Indirect CSS imports', files(stylesheets.indirect))}
      {group('CSS imported directly by', importers(importedBy.direct))}
      {group('CSS imported indirectly by', importers(importedBy.indirect))}
    </>
  );
}

export function CodeExamples({ name, codeMatches }: CodeExamplesProps) {
  const counts = catalogExamples[name].snippets;
  const id = useId();
  const [open, setOpen] = useState(false);
  const { value, failed, retry } = useDetails(name, open);
  const [selection, setSelection] = useState<string>();
  const languages = Object.entries(codeMatches)
    .filter(([, terms]) => terms.length)
    .map(([language]) => language);
  const language = selection ?? languages[0] ?? (counts.HTML ? 'HTML' : 'React');
  const snippets = (language === 'HTML' ? value?.html : value?.react) ?? [];
  const files = language === 'React' && snippets.length > 1 ? value?.reactFiles : undefined;
  if (!counts.HTML && !counts.React) return null;

  return (
    <Disclosure
      className="component-examples"
      summary={
        languages.length ? `Code examples · Matches in ${languages.join(' and ')}` : 'Code examples'
      }
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      {failed && <LoadFailure what="the code examples" onRetry={retry} />}
      {open && !value && !failed && <p role="status">Loading code examples…</p>}
      {open && counts.HTML > 0 && counts.React > 0 && (
        <SegmentedControl
          label={`Example language for ${name}`}
          items={[
            { value: 'HTML', label: 'HTML' },
            { value: 'React', label: 'React' },
          ]}
          value={language}
          onValueChange={setSelection}
        />
      )}
      {open && files && (
        <div className="example-file-picker">
          <Combobox
            aria-label={`Jump to a source file in ${name}`}
            placeholder="Jump to file"
            listLabel={`Source files in ${name}`}
            toggleLabel={`Show source files in ${name}`}
            options={files.map((label, index) => ({ label, value: `${id}-${index}` }))}
            value=""
            onValueChange={(target) => {
              const block = document.getElementById(target);
              block?.focus({ preventScroll: true });
              block?.scrollIntoView();
            }}
          />
        </div>
      )}
      {open &&
        snippets.map((text, index) => {
          const file = files?.[index];
          const number = snippets.length > 1 ? ` ${index + 1} of ${snippets.length}` : '';
          const label = file
            ? `${file} (${index + 1}/${snippets.length})`
            : `${name} · ${language}${number}`;
          return (
            <CodeBlock
              key={label}
              id={file ? `${id}-${index}` : undefined}
              tabIndex={file ? -1 : undefined}
              label={label}
              text={text}
              language={language === 'HTML' ? 'html' : (file?.split('.').at(-1) ?? 'tsx')}
              highlightQuery={language === 'HTML' ? codeMatches.HTML : codeMatches.React}
              copyButtonProps={{
                'aria-label': `Copy ${file ?? `${language} example${number}`} for ${name}`,
                errorMessage: 'Copy failed',
              }}
            />
          );
        })}
    </Disclosure>
  );
}

type ImportComponent = { name: string; spec: string };
type FavoriteCard = { name: string; spec?: string; imports?: ImportComponent[] };

function useComponentImports(
  components: ImportComponent[],
  label: string,
  styles?: ImportComponent[],
) {
  const [includeBase, setIncludeBase] = useState(true);
  const [includeProps, setIncludeProps] = useState(false);
  const { css, react } = formatComponentImports(components, includeBase, includeProps);
  const options = (
    <div className="row">
      <label className="s2g-choice">
        <Checkbox
          aria-label={`Include base.css for ${label}`}
          checked={includeBase}
          onChange={(event) => setIncludeBase(event.currentTarget.checked)}
        />
        Include base.css
      </label>
      {react && (
        <label className="s2g-choice">
          <Checkbox
            aria-label={`Include React props types for ${label}`}
            checked={includeProps}
            onChange={(event) => setIncludeProps(event.currentTarget.checked)}
          />
          Include React props types
        </label>
      )}
    </div>
  );
  return {
    css: styles ? formatComponentImports(styles, includeBase).css : css,
    react,
    options,
  };
}

/** Closed panels would otherwise add thousands of elements to the first layout. */
function ImportsDisclosure({ children, ...props }: DisclosureProps) {
  const [opened, setOpened] = useState(false);
  return (
    <Disclosure {...props} onToggle={(event) => event.currentTarget.open && setOpened(true)}>
      {opened && children}
    </Disclosure>
  );
}

export function TemplateImports({
  name,
  components,
}: {
  name: string;
  components: ImportComponent[];
}) {
  const { css, options } = useComponentImports([], name, components);
  return (
    <ImportsDisclosure className="component-examples" summary="CSS imports">
      {options}
      <CodeBlock
        label={`${name} · CSS`}
        text={css}
        language="css"
        defaultWrap
        copyButtonProps={{
          'aria-label': `Copy CSS imports for ${name}`,
          errorMessage: 'Copy failed',
        }}
      />
    </ImportsDisclosure>
  );
}

export function FavoriteImports({ cards }: { cards: FavoriteCard[] }) {
  const components = cards.flatMap(({ name, spec }) => (spec ? [{ name, spec }] : []));
  const styles = new Map(components.map((component) => [component.spec, component]));
  for (const { imports } of cards) {
    for (const component of imports ?? []) styles.set(component.spec, component);
  }
  const { css, react, options } = useComponentImports(components, 'all favorites', [
    ...styles.values(),
  ]);
  const title = cards.length && !react ? 'CSS' : 'CSS & React';
  return (
    <Disclosure
      className="theme-settings favorite-imports"
      summary={`${title} imports for favorites (${cards.length})`}
    >
      {cards.length > components.length && (
        <p>Templates contribute CSS only. Star individual components for React imports.</p>
      )}
      {cards.length === 0 ? (
        <p>Star a component or template to copy its imports here.</p>
      ) : (
        <>
          {options}
          <CodeBlock
            label="CSS"
            text={css}
            language="css"
            defaultWrap
            copyButtonProps={{ 'aria-label': 'Copy CSS imports for all favorites' }}
          />
          {react && (
            <CodeBlock
              label="React"
              text={react}
              language="tsx"
              defaultWrap
              copyButtonProps={{ 'aria-label': 'Copy React imports for all favorites' }}
            />
          )}
        </>
      )}
    </Disclosure>
  );
}

export function ComponentImports({
  name,
  spec,
  codeMatches,
  stylesheetCards,
  onVisit,
}: CodeExamplesProps & StylesheetProps & { spec: string }) {
  const { css, react, options } = useComponentImports([{ name, spec }], name);

  return (
    <>
      <ImportsDisclosure className="component-imports" summary="CSS & React imports">
        {options}
        <code>{css}</code>
        <CopyButton
          text={css}
          aria-label={`Copy CSS imports for ${name}`}
          errorMessage="Copy failed"
        >
          Copy CSS
        </CopyButton>
        <code>{react}</code>
        <CopyButton
          text={react}
          aria-label={`Copy React import for ${name}`}
          errorMessage="Copy failed"
        >
          Copy React
        </CopyButton>
        <StylesheetGroups name={name} stylesheetCards={stylesheetCards} onVisit={onVisit} />
      </ImportsDisclosure>
      <CodeExamples name={name} codeMatches={codeMatches} />
      <ComponentVariables name={name} />
    </>
  );
}
