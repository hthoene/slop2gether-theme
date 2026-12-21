import { useState } from 'react';
import {
  FormField,
  Highlight,
  SearchField,
  SegmentedControl,
  Typography,
} from '@slop2gether/react';
import type { Example } from './gallery';

function HighlightDemo() {
  const [search, setSearch] = useState('print studio');
  const [mode, setMode] = useState('words');
  const query = mode === 'words' ? search.split(/\s+/) : search;

  return (
    <div className="field-demo">
      <FormField label="Find in this result">
        <SearchField
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Try print studio"
        />
      </FormField>
      <SegmentedControl
        label="Match"
        items={[
          { value: 'words', label: 'Any word' },
          { value: 'phrase', label: 'Exact phrase' },
        ]}
        value={mode}
        onValueChange={setMode}
      />
      <Typography as="h3" variant="heading">
        <Highlight query={query}>Printmaking at Studio No. 3</Highlight>
      </Typography>
      <Typography>
        <Highlight query={query}>
          Print a two-color poster in our print studio. Take home your print and a set of postcards.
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
