import { useState } from 'react';
import { PageRangeField, parsePageRange } from '@slop2gether/react';
import type { Example } from './gallery';

function ProofPages() {
  const [value, setValue] = useState('1, 3–5');
  const pages = Array.from({ length: 12 }, (_, index) => index + 1);
  const selection = parsePageRange(value, pages.length);
  const selected = pages.filter(selection.includes);

  return (
    <div style={{ display: 'grid', gap: 'var(--s2g-space-3)' }}>
      <PageRangeField
        label="Proof pages (1–12)"
        value={value}
        count={pages.length}
        onChange={(event) => setValue(event.target.value)}
      />
      <output>
        {selected.length ? 'Print order · ' + selected.join(', ') : 'No pages selected'}
      </output>
    </div>
  );
}

export default {
  group: 'Fields',
  render: ProofPages,
  icon: 'M6 3h12v18H6zM9 8h6M9 12h3M9 16h6',
} satisfies Example;
