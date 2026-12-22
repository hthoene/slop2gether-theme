import { useState } from 'react';
import { ColumnMapping } from '@slop2gether/react';
import type { Example } from './gallery';

const columns = [
  { value: 'species', label: 'Timber', sample: 'White oak' },
  { value: 'cut', label: 'Profile', sample: 'Quarter sawn' },
  { value: 'length', label: 'Length (mm)', sample: '1800' },
];

function CutList() {
  const [values, setValues] = useState<Record<string, string>>({ wood: 'species', size: 'length' });
  return (
    <ColumnMapping
      label="Match sawmill columns to the cut list. Samples come from the first board."
      columns={columns}
      fields={[
        { name: 'wood', label: 'Species' },
        { name: 'size', label: 'Board length (mm)' },
      ].map(({ name, label }) => {
        const value = values[name];
        const repeated = value && values.wood === values.size;
        return {
          name,
          label,
          value,
          required: true,
          hint: columns.find((column) => column.value === value)?.sample,
          error: repeated ? 'Choose different columns.' : value ? undefined : 'Choose a column.',
        };
      })}
      onMappingChange={(name, value) => setValues({ ...values, [name]: value })}
    />
  );
}

export default {
  group: 'Data',
  render: CutList,
  icon: 'M3 4h6v6H3z M15 4h6v6h-6z M3 14h6v6H3z M15 14h6v6h-6z M9 7h6 M9 17h6',
} satisfies Example;
