import { useState } from 'react';
import { FormField, MultiSelect } from '@slop2gether/react';
import type { Example } from './gallery';

const topics = [
  'Accessibility',
  'Animation',
  'Brand design',
  'Color theory',
  'Content design',
  'Data visualization',
  'Design systems',
  'Field research',
  'Iconography',
  'Illustration',
  'Information architecture',
  'Interaction design',
  'Internationalization',
  'Mobile design',
  'Motion design',
  'Prototyping',
  'Responsive layouts',
  'Typography',
  'Usability testing',
  'User research',
].map((label) => ({ value: label, label }));

function MultiSelectDemo() {
  const [selected, setSelected] = useState(['Typography', 'Accessibility']);
  return (
    <FormField
      label="Workshop topics"
      hint="Try “design” or “research”. Press Tab to reach selected topics and Space to remove one."
    >
      <MultiSelect
        options={topics}
        value={selected}
        onValueChange={setSelected}
        name="topics"
        placeholder="Search topics"
        listLabel="Available topics"
        selectedLabel="Selected topics"
      />
    </FormField>
  );
}

export default {
  group: 'Fields',
  render: MultiSelectDemo,
  icon: 'M3 3h18v9H3z M14 7l2 2 2-2 M3 16h8v5H3z M15 16h6v5h-6z',
} satisfies Example;
