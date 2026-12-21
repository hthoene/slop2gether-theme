import { useState } from 'react';
import { FormField, Highlight, SearchField, Typography } from '@slop2gether/react';
import type { Example } from './gallery';

function HighlightDemo() {
  const [query, setQuery] = useState('print');

  return (
    <div className="field-demo">
      <FormField label="Find in this result">
        <SearchField
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Try print or studio"
        />
      </FormField>
      <Typography as="h3" variant="heading">
        <Highlight query={query}>Printmaking at Studio No. 3</Highlight>
      </Typography>
      <Typography>
        <Highlight query={query}>
          Print a two-color poster on the studio letterpress. Take home your print and a set of
          postcards.
        </Highlight>
      </Typography>
    </div>
  );
}

export default {
  group: 'Data',
  render: HighlightDemo,
  icon: 'M4 20h16 M5 16l2-5L16 2l6 6-9 9-5 1z M7 11l6 6',
} satisfies Example;
