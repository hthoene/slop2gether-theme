import { useState } from 'react';
import { EditableGrid } from '@slop2gether/react';
import { cart, columns, materialCost, materialRows, money } from './workshop-materials';
import type { Example } from './gallery';

function CartBudget() {
  const [lines, setLines] = useState(cart);

  return (
    <>
      <EditableGrid
        caption="Rolling workshop cart · Materials (USD)"
        columns={columns}
        rows={materialRows(lines, setLines)}
      />
      <div
        role="status"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          gap: 'var(--s2g-space-2)',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        <strong>Materials total</strong>
        <strong>{money(materialCost(lines))}</strong>
      </div>
    </>
  );
}

export default {
  group: 'Data',
  render: CartBudget,
  icon: 'M3 4h18v16H3z M3 9h18 M3 14h18 M10 9v11 M16 9v11',
  fullWidth: true,
} satisfies Example;
