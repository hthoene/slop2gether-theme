import { useState } from 'react';
import {
  Checkbox,
  CodeBlock,
  CopyButton,
  Disclosure,
  Highlight,
  SearchField,
  SegmentedControl,
  Stack,
} from '@slop2gether/react';
import { formatComponentImports } from '../../packages/theme/bin/format-imports.mjs';

type CSSVariable = {
  name: string;
  values: { scope: string; conditions: string[]; value: string }[];
};

declare const catalogExamples: Record<
  string,
  { html: string[]; react: string[]; variables: CSSVariable[]; imports?: string[] }
>;

export function exampleData(name: string) {
  return catalogExamples[name];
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
  const { variables } = exampleData(name);
  const [open, setOpen] = useState(false);
  const [scope, setScope] = useState('all');
  const [differencesOnly, setDifferencesOnly] = useState(false);
  const [query, setQuery] = useState('');
  const terms = query.toLowerCase().match(/\S+/g) ?? [];
  const matches = filterVariables(variables, name, scope, terms, differencesOnly);
  const emptyMessage = differencesOnly
    ? 'No matching differences. Try another search or turn off “Differences only”.'
    : 'No matches. Try another scope, name or value.';

  return (
    <Disclosure
      className="component-variables"
      summary={`CSS variables & defaults (${variables.length})`}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      {!variables.length && <p>No public CSS variables found for {name}.</p>}
      {open && variables.length > 0 && (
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
              {matches.length} of {variables.length}{' '}
              {variables.length === 1 ? 'variable' : 'variables'}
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

type ExampleLinksProps = {
  name: string;
  links: { name: string; id: string }[];
  onVisit: (id: string) => void;
};

export function ExampleLinks({ name, links, onVisit }: ExampleLinksProps) {
  if (!links.length) return null;
  const isTemplate = !!catalogExamples[name].imports;
  const label = isTemplate ? `Components used in ${name}` : `Templates using ${name}`;
  return (
    <nav className="template-components" aria-label={label}>
      <strong>{isTemplate ? 'Components used' : 'Used in templates'}</strong>
      <div className="row">
        {links.map(({ name, id }) => (
          <a
            key={id}
            href={'#' + id}
            onClick={(event) => {
              if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) onVisit(id);
            }}
          >
            {name}
          </a>
        ))}
      </div>
    </nav>
  );
}

export function CodeExamples({ name, codeMatches }: CodeExamplesProps) {
  const { html, react } = catalogExamples[name];
  const [open, setOpen] = useState(false);
  const [selection, setSelection] = useState<string>();
  const languages = Object.entries(codeMatches)
    .filter(([, terms]) => terms.length)
    .map(([language]) => language);
  const language = selection ?? languages[0] ?? (html.length ? 'HTML' : 'React');
  const snippets = language === 'HTML' ? html : react;
  if (!snippets.length) return null;

  return (
    <Disclosure
      className="component-examples"
      summary={
        languages.length ? `Code examples · Matches in ${languages.join(' and ')}` : 'Code examples'
      }
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      {open && html.length > 0 && react.length > 0 && (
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
      {open &&
        snippets.map((text, index) => {
          const number = snippets.length > 1 ? ` ${index + 1} of ${snippets.length}` : '';
          const label = `${name} · ${language}${number}`;
          return (
            <CodeBlock
              key={label}
              label={label}
              text={text}
              highlightQuery={language === 'HTML' ? codeMatches.HTML : codeMatches.React}
              copyButtonProps={{
                'aria-label': `Copy ${language} example${number} for ${name}`,
                errorMessage: 'Copy failed',
              }}
            />
          );
        })}
    </Disclosure>
  );
}

type ImportComponent = { name: string; spec: string };
type FavoriteImportsProps = { components: ImportComponent[]; hasTemplates: boolean };

function useComponentImports(components: ImportComponent[], label: string) {
  const [includeBase, setIncludeBase] = useState(true);
  const baseOption = (
    <label className="s2g-choice">
      <Checkbox
        aria-label={`Include base.css for ${label}`}
        checked={includeBase}
        onChange={(event) => setIncludeBase(event.currentTarget.checked)}
      />
      Include base.css
    </label>
  );
  return { ...formatComponentImports(components, includeBase), baseOption };
}

export function TemplateImports({
  name,
  components,
}: {
  name: string;
  components: ImportComponent[];
}) {
  const { css, baseOption } = useComponentImports(components, name);
  return (
    <Disclosure className="component-examples" summary="CSS imports">
      {baseOption}
      <CodeBlock
        label={`${name} · CSS`}
        text={css}
        defaultWrap
        copyButtonProps={{
          'aria-label': `Copy CSS imports for ${name}`,
          errorMessage: 'Copy failed',
        }}
      />
    </Disclosure>
  );
}

export function FavoriteImports({ components, hasTemplates }: FavoriteImportsProps) {
  const { css, react, baseOption } = useComponentImports(components, 'all favorites');
  return (
    <Disclosure
      className="theme-settings favorite-imports"
      summary={`CSS & React imports for favorites (${components.length})`}
    >
      {hasTemplates && <p>Templates have no package imports and are excluded.</p>}
      {components.length === 0 ? (
        <p>Star a component to copy its imports here.</p>
      ) : (
        <>
          {baseOption}
          <CodeBlock
            label="CSS"
            text={css}
            defaultWrap
            copyButtonProps={{ 'aria-label': 'Copy CSS imports for all favorites' }}
          />
          <CodeBlock
            label="React"
            text={react}
            defaultWrap
            copyButtonProps={{ 'aria-label': 'Copy React imports for all favorites' }}
          />
        </>
      )}
    </Disclosure>
  );
}

export function ComponentImports({
  name,
  spec,
  codeMatches,
}: CodeExamplesProps & { spec: string }) {
  const { css, react, baseOption } = useComponentImports([{ name, spec }], name);

  return (
    <>
      <Disclosure className="component-imports" summary="CSS & React imports">
        {baseOption}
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
      </Disclosure>
      <CodeExamples name={name} codeMatches={codeMatches} />
      <ComponentVariables name={name} />
    </>
  );
}
