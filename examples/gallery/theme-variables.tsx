import { useLayoutEffect, useRef, useState } from 'react';
import { CopyButton, Disclosure, Pagination, SearchField } from '@slop2gether/react';

const pageSize = 6;
const order = new Intl.Collator('en', { numeric: true });

function readVariables(keynote: CSSStyleDeclaration, daylight: CSSStyleDeclaration) {
  const names = new Set([...keynote, ...daylight]);
  return [...names]
    .filter((name) => name.startsWith('--s2g-'))
    .sort(order.compare)
    .map((name) => ({
      reference: `var(${name})`,
      dark: keynote.getPropertyValue(name).trim(),
      light: daylight.getPropertyValue(name).trim(),
    }));
}

type Variable = ReturnType<typeof readVariables>[number];

function Value({ mode, value }: { mode: string; value: string }) {
  return (
    <div>
      <dt>{mode}</dt>
      <dd>
        {CSS.supports('color', value) && (
          <span aria-hidden="true" style={{ backgroundColor: value }} />
        )}
        <code>{value || 'Unset'}</code>
      </dd>
    </div>
  );
}

function VariableRow({ reference, dark, light }: Variable) {
  return (
    <li>
      <code>{reference}</code>
      <dl>
        <Value mode="Keynote" value={dark} />
        <Value mode="Daylight" value={light} />
      </dl>
      <CopyButton text={reference} aria-label={`Copy ${reference}`} errorMessage="Copy failed" />
    </li>
  );
}

function VariableList({ variables }: { variables: Variable[] }) {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const terms = query.trim().toLowerCase().split(/\s+/);
  const matches = variables.filter(({ reference, dark, light }) => {
    const text = `${reference} ${dark} ${light}`.toLowerCase();
    return terms.every((term) => text.includes(term));
  });
  const pageCount = Math.ceil(matches.length / pageSize);
  const current = Math.min(page, pageCount || 1);
  const start = (current - 1) * pageSize;

  return (
    <div className="theme-variables">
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
        <p role="status">
          {matches.length
            ? `${matches.length} of ${variables.length} variables`
            : 'No matches. Try another name or value.'}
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
          <VariableRow key={variable.reference} {...variable} />
        ))}
      </ul>
    </div>
  );
}

export function ThemeVariables() {
  const keynote = useRef<HTMLSpanElement>(null);
  const daylight = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [variables, setVariables] = useState<Variable[]>([]);

  useLayoutEffect(() => {
    if (!open) return;
    function update() {
      if (keynote.current && daylight.current) {
        setVariables(
          readVariables(getComputedStyle(keynote.current), getComputedStyle(daylight.current)),
        );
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
  }, [open]);

  return (
    <Disclosure
      className="theme-settings"
      summary="Compare theme variables"
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <span hidden ref={keynote} data-s2g-theme="keynote" />
      <span hidden ref={daylight} data-s2g-theme="daylight" />
      <VariableList variables={variables} />
    </Disclosure>
  );
}
