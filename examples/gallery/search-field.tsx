import { useEffect, useState } from 'react';
import { FormField } from '@slop2gether/react/form-field';
import { Highlight } from '@slop2gether/react/highlight';
import { SearchField } from '@slop2gether/react/search-field';
import { SettingRow } from '@slop2gether/react/setting-row';
import { Switch } from '@slop2gether/react/switch';
import { createHighlightMatcher } from '@slop2gether/theme/components/highlight.mjs';

const projects = [
  'Café interiors',
  'Garden journal',
  'Studio notes',
  'Studio portraits',
  'Travel sketches',
];

export function SearchFieldDemo() {
  const [query, setQuery] = useState('Studio');
  const [resultQuery, setResultQuery] = useState(query);
  const [ignoreAccents, setIgnoreAccents] = useState(false);
  const [locked, setLocked] = useState(false);
  const loading = query !== resultQuery;

  useEffect(() => {
    if (!loading) return;
    const timer = window.setTimeout(() => setResultQuery(query), 1000);
    return () => window.clearTimeout(timer);
  }, [loading, query]);

  const term = resultQuery.trim();
  const matcher = createHighlightMatcher(term, { ignoreAccents });
  const matches = term ? projects.filter(matcher.test) : projects;

  return (
    <div className="field-demo">
      <FormField
        label="Search projects"
        hint="Try “cafe” with Ignore accents on and off. When unlocked, Escape clears the query."
      >
        <SearchField
          name="q"
          aria-disabled={locked}
          value={query}
          loading={loading}
          loadingMessage="Updating results…"
          resultCount={matches.length}
          onChange={(event) => {
            const value = event.target.value;
            setQuery(value);
            if (!value) setResultQuery('');
          }}
          placeholder="Project name"
          clearLabel="Clear project search"
        />
      </FormField>
      <SettingRow label="Ignore accents">
        <Switch
          checked={ignoreAccents}
          onChange={(event) => setIgnoreAccents(event.currentTarget.checked)}
        />
      </SettingRow>
      <SettingRow
        label="Lock search"
        description="Prevent edits and clearing while keeping the query available to copy."
      >
        <Switch checked={locked} onChange={(event) => setLocked(event.currentTarget.checked)} />
      </SettingRow>
      <ul
        role="list"
        aria-busy={loading}
        style={{
          margin: 0,
          padding: 0,
          listStyle: 'none',
          minBlockSize: `calc(${projects.length} * (1lh + var(--s2g-space-2)))`,
        }}
      >
        {matches.map((name) => (
          <li key={name} style={{ paddingBlock: 'var(--s2g-space-1)' }}>
            <Highlight query={term} ignoreAccents={ignoreAccents}>
              {name}
            </Highlight>
          </li>
        ))}
      </ul>
    </div>
  );
}
