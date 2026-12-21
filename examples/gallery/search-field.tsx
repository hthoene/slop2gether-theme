import { useState } from 'react';
import { FormField, SearchField } from '@slop2gether/react';

const projects = ['Garden journal', 'Studio notes', 'Studio portraits', 'Travel sketches'];

export function SearchFieldDemo() {
  const [query, setQuery] = useState('Studio');
  const matches = projects.filter((name) =>
    name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div>
      <FormField label="Search projects" hint="Press Escape to clear the search.">
        <SearchField
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Project name"
          clearLabel="Clear project search"
        />
      </FormField>
      <p role="status">
        <bdi>
          {matches.length} of {projects.length} projects
        </bdi>
      </p>
      <ul style={{ minBlockSize: `${projects.length}lh` }}>
        {matches.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
    </div>
  );
}
