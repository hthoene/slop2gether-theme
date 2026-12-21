import { useEffect, useState } from 'react';
import { FormField, SearchField } from '@slop2gether/react';

const projects = ['Garden journal', 'Studio notes', 'Studio portraits', 'Travel sketches'];

export function SearchFieldDemo() {
  const [query, setQuery] = useState('Studio');
  const [resultQuery, setResultQuery] = useState(query);
  const loading = query !== resultQuery;

  useEffect(() => {
    if (!loading) return;
    const timer = window.setTimeout(() => setResultQuery(query), 1000);
    return () => window.clearTimeout(timer);
  }, [loading, query]);

  const matches = projects.filter((name) =>
    name.toLowerCase().includes(resultQuery.trim().toLowerCase()),
  );

  return (
    <div>
      <FormField label="Search projects" hint="Type to search. Press Escape to clear.">
        <SearchField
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
      <ul aria-busy={loading} style={{ minBlockSize: `${projects.length}lh` }}>
        {matches.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
    </div>
  );
}
