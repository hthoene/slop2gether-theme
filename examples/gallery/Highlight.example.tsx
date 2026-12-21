import { useState } from 'react';
import {
  FormField,
  Highlight,
  SearchField,
  SegmentedControl,
  SettingRow,
  Switch,
  Typography,
} from '@slop2gether/react';
import type { Example } from './gallery';

const description =
  'The café serves croissants and crème brûlée. Find Café Cre\u0300me by the river in Montréal.';

function HighlightDemo() {
  const [search, setSearch] = useState('cafe creme');
  const [ignoreAccents, setIgnoreAccents] = useState(true);
  const [mode, setMode] = useState('words');
  const query = mode === 'words' ? search.split(/\s+/) : search;

  return (
    <div className="field-demo">
      <FormField label="Find in this result">
        <SearchField
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Try cafe creme"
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
      <SettingRow label="Ignore accents">
        <Switch
          checked={ignoreAccents}
          onChange={(event) => setIgnoreAccents(event.currentTarget.checked)}
        />
      </SettingRow>
      <Typography as="h3" variant="heading">
        <Highlight query={query} ignoreAccents={ignoreAccents}>
          Brunch at Café Crème
        </Highlight>
      </Typography>
      <Typography>
        <Highlight query={query} ignoreAccents={ignoreAccents}>
          {description}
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
