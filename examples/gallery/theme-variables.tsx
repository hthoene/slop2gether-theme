import { useContext, useLayoutEffect, useRef, useState } from 'react';
import { Badge } from '@slop2gether/react/badge';
import { Button } from '@slop2gether/react/button';
import { Checkbox } from '@slop2gether/react/checkbox';
import { CopyButton } from '@slop2gether/react/copy-button';
import { Disclosure } from '@slop2gether/react/disclosure';
import { Highlight } from '@slop2gether/react/highlight';
import { Pagination } from '@slop2gether/react/pagination';
import { SearchField } from '@slop2gether/react/search-field';
import { Select } from '@slop2gether/react/select';
import { Stack } from '@slop2gether/react/stack';
import { AccentContext, accentStyle } from './gallery-accent';

const pageSize = 6;
const order = new Intl.Collator('en', { numeric: true });

function readMode(probe: HTMLElement) {
  const style = getComputedStyle(probe);
  const values = new Map<string, string>();
  for (const name of style) {
    if (!name.startsWith('--s2g-')) continue;
    const value = style.getPropertyValue(name).trim();
    // Resolve derived colors in their own color scheme before drawing them on a canvas.
    if (value.includes('(') && CSS.supports('color', value)) {
      probe.style.color = value;
      values.set(name, style.color);
    } else {
      values.set(name, value);
    }
  }
  probe.style.removeProperty('color');
  return values;
}

function readVariables(keynote: HTMLElement, daylight: HTMLElement) {
  const dark = readMode(keynote);
  const light = readMode(daylight);
  const names = new Set([...dark.keys(), ...light.keys()]);
  return [...names].sort(order.compare).map((name) => ({
    name,
    reference: `var(${name})`,
    dark: dark.get(name) ?? '',
    light: light.get(name) ?? '',
  }));
}

type Variable = ReturnType<typeof readVariables>[number];

function luminance([red, green, blue]: Uint8ClampedArray) {
  function linear(channel: number) {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  }
  return 0.2126 * linear(red) + 0.7152 * linear(green) + 0.0722 * linear(blue);
}

export function measureContrast(page: string, background: string, text: string) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const context = canvas.getContext('2d');
  if (!context) return null;

  const paint = (color: string) => {
    context.fillStyle = color;
    context.fillRect(0, 0, 1, 1);
  };

  paint(page);
  paint(background);
  const surface = luminance(context.getImageData(0, 0, 1, 1).data);
  paint(text);
  const ink = luminance(context.getImageData(0, 0, 1, 1).data);
  return (Math.max(ink, surface) + 0.05) / (Math.min(ink, surface) + 0.05);
}

export function formatContrast(ratio: number | null) {
  return ratio === null ? 'Ratio unavailable' : `${ratio.toFixed(2)}:1`;
}

export const normalTextMinimum = 4.5;
const aaMinimums = [
  { label: 'Normal text', minimum: normalTextMinimum },
  { label: 'Large text', minimum: 3 },
];

export function ContrastBadge({ ratio, minimum }: { ratio: number; minimum: number }) {
  const passes = ratio >= minimum;
  return <Badge variant={passes ? 'success' : 'error'}>{passes ? 'Pass' : 'Fail'}</Badge>;
}

function ContrastResults({ ratio }: { ratio: number }) {
  return (
    <dl>
      {aaMinimums.map(({ label, minimum }) => (
        <div className="bar" key={label}>
          <dt>
            {label} ≥ {minimum}:1
          </dt>
          <dd>
            <ContrastBadge ratio={ratio} minimum={minimum} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

function themeColors(variables: Variable[]) {
  return new Map(
    variables
      .filter(({ dark, light }) => CSS.supports('color', dark) && CSS.supports('color', light))
      .map((variable) => [variable.name, variable]),
  );
}

function TextContrast({ variables }: { variables: Variable[] }) {
  const [text, setText] = useState('--s2g-text');
  const [background, setBackground] = useState('--s2g-surface');
  const colors = themeColors(variables);
  const ink = colors.get(text);
  const surface = colors.get(background);
  const page = colors.get('--s2g-page');
  if (!ink || !surface || !page) return null;

  const options = [...colors.keys()].map((name) => <option key={name}>{name}</option>);
  return (
    <section className="theme-contrast">
      <h2>WCAG AA text contrast</h2>
      <div>
        <label>
          Text color
          <Select value={text} onChange={(event) => setText(event.target.value)}>
            {options}
          </Select>
        </label>
        <label>
          Background color
          <Select value={background} onChange={(event) => setBackground(event.target.value)}>
            {options}
          </Select>
        </label>
      </div>
      <div aria-live="polite" aria-atomic="true">
        {(['Keynote', 'Daylight'] as const).map((mode) => {
          const key = mode === 'Keynote' ? 'dark' : 'light';
          const color = ink[key];
          const backgroundColor = surface[key];
          const ratio = measureContrast(page[key], backgroundColor, color);
          return (
            <div key={mode} data-s2g-theme={mode.toLowerCase()}>
              <div className="bar">
                {mode}
                <strong>{formatContrast(ratio)}</strong>
              </div>
              <p style={{ color, backgroundColor }}>The next workshop starts at 9 am.</p>
              {ratio !== null && <ContrastResults ratio={ratio} />}
            </div>
          );
        })}
      </div>
      <small>
        AA checks use unrounded ratios. Transparent backgrounds blend with each theme’s page color.
      </small>
    </section>
  );
}

function Value({ mode, value, terms }: { mode: string; value: string; terms: readonly string[] }) {
  return (
    <div>
      <dt>{mode}</dt>
      <dd>
        {CSS.supports('color', value) && (
          <span aria-hidden="true" style={{ backgroundColor: value }} />
        )}
        <code>{value ? <Highlight query={terms}>{value}</Highlight> : 'Unset'}</code>
      </dd>
    </div>
  );
}

export type VariableFilter = {
  name: string;
  usage: 'variables' | 'variablesWithImports';
};

type ExampleLinks = {
  countExamples: (filter: VariableFilter) => number;
  onShow: (filter: VariableFilter, button: HTMLButtonElement) => void;
};

function VariableRow({
  name,
  reference,
  dark,
  light,
  terms,
  usage,
  countExamples,
  onShow,
}: Variable & VariableFilter & ExampleLinks & { terms: readonly string[] }) {
  const filter = { name, usage };
  const count = countExamples(filter);
  const label = count === 1 ? '1 example' : `${count} examples`;
  return (
    <li>
      <code>
        <Highlight query={terms}>{reference}</Highlight>
      </code>
      <dl>
        <Value mode="Keynote" value={dark} terms={terms} />
        <Value mode="Daylight" value={light} terms={terms} />
      </dl>
      <div className="row">
        {count ? (
          <Button
            aria-label={`Show ${label} using ${name}`}
            onClick={(event) => onShow(filter, event.currentTarget)}
          >
            {label}
          </Button>
        ) : (
          <p>{usage === 'variables' ? 'No direct uses' : 'No uses'}</p>
        )}
        <CopyButton text={reference} aria-label={`Copy ${reference}`} errorMessage="Copy failed" />
      </div>
    </li>
  );
}

type ComparisonProps = ExampleLinks & {
  favorites: { name: string; variables: Set<string>; variablesWithImports: Set<string> }[];
};

function VariableList({
  variables,
  favorites,
  ...links
}: { variables: Variable[] } & ComparisonProps) {
  const [query, setQuery] = useState('');
  const [differencesOnly, setDifferencesOnly] = useState(false);
  const [sharedOnly, setSharedOnly] = useState(false);
  const [includeImports, setIncludeImports] = useState(false);
  const [page, setPage] = useState(1);
  const terms = query.trim().toLowerCase().split(/\s+/);
  const usage = sharedOnly && includeImports ? 'variablesWithImports' : 'variables';
  const scope = sharedOnly
    ? variables.filter(
        ({ name }) => favorites.length > 0 && favorites.every((card) => card[usage].has(name)),
      )
    : variables;
  const matches = scope.filter(({ reference, dark, light }) => {
    if (differencesOnly && dark === light) return false;
    const text = `${reference} ${dark} ${light}`.toLowerCase();
    return terms.every((term) => text.includes(term));
  });
  function status() {
    if (sharedOnly && !favorites.length) {
      return 'Star a component to compare its variables. Templates are excluded.';
    }
    if (sharedOnly && !scope.length) {
      return 'No shared theme variables. Change your favorites or turn off “Used by all favorites”.';
    }
    if (matches.length) return `${matches.length} of ${scope.length} variables`;
    return differencesOnly
      ? 'No matching differences. Try another search or turn off “Differences only”.'
      : 'No matches. Try another name or value.';
  }
  const pageCount = Math.ceil(matches.length / pageSize);
  const current = Math.min(page, pageCount || 1);
  const start = (current - 1) * pageSize;

  return (
    <Stack className="theme-variables" gap="small">
      <div className="bar">
        <SearchField
          aria-label="Search theme variables by name or value"
          placeholder="Name or value"
          clearLabel="Clear variable search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setPage(1);
          }}
        />
        <label className="s2g-choice">
          <Checkbox
            checked={differencesOnly}
            onChange={(event) => {
              setDifferencesOnly(event.currentTarget.checked);
              setPage(1);
            }}
          />
          Differences only
        </label>
        <label className="s2g-choice">
          <Checkbox
            checked={sharedOnly}
            onChange={(event) => {
              setSharedOnly(event.currentTarget.checked);
              setPage(1);
            }}
          />
          Used by all favorites
        </label>
        {sharedOnly && (
          <label className="s2g-choice">
            <Checkbox
              checked={includeImports}
              onChange={(event) => {
                setIncludeImports(event.currentTarget.checked);
                setPage(1);
              }}
            />
            Include CSS imports
          </label>
        )}
      </div>
      <div className="bar">
        <p role="status">
          {status()}
          {sharedOnly && favorites.length > 0 && (
            <>
              <br />
              {includeImports
                ? 'Checking direct use and all CSS imports in '
                : 'Checking direct use in '}
              {favorites.map(({ name }) => name).join(', ')}. Templates are excluded.
            </>
          )}
        </p>
        <Pagination
          aria-label="Theme variables"
          page={current}
          pageCount={pageCount}
          onPageChange={setPage}
        />
      </div>
      <ul>
        {matches.slice(start, start + pageSize).map((variable) => (
          <VariableRow
            key={variable.reference}
            {...variable}
            terms={terms}
            usage={usage}
            {...links}
          />
        ))}
      </ul>
    </Stack>
  );
}

export function ThemeVariables(props: ComparisonProps) {
  const accents = useContext(AccentContext);
  const keynote = useRef<HTMLSpanElement>(null);
  const daylight = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [variables, setVariables] = useState<Variable[]>([]);

  useLayoutEffect(() => {
    if (!open) return;
    function update() {
      if (keynote.current && daylight.current) {
        setVariables(readVariables(keynote.current, daylight.current));
      }
    }
    const pointer = window.matchMedia('(pointer: coarse)');
    update();
    pointer.addEventListener('change', update);
    window.addEventListener('resize', update);
    return () => {
      pointer.removeEventListener('change', update);
      window.removeEventListener('resize', update);
    };
  }, [open, accents]);

  return (
    <Disclosure
      className="theme-settings"
      summary="Compare theme variables"
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <span hidden ref={keynote} data-s2g-theme="keynote" style={accentStyle(accents.keynote)} />
      <span hidden ref={daylight} data-s2g-theme="daylight" style={accentStyle(accents.daylight)} />
      <p className="theme-defaults">
        Values and contrast reflect the accent selected in each mode.
      </p>
      <TextContrast variables={variables} />
      <VariableList variables={variables} {...props} />
    </Disclosure>
  );
}
