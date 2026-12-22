import { useState } from 'react';
import { EditableGrid, type EditableGridRow } from '@slop2gether/react';
import type { Example } from './gallery';

const stock = [
  { id: 'deck', name: 'Birch ply, 18 mm', qty: 3, cents: 4860 },
  { id: 'frame', name: 'Pine rail, 2.4 m', qty: 8, cents: 825 },
  { id: 'wheels', name: 'Locking caster', qty: 4, cents: 1475 },
  { id: 'handles', name: 'Recessed pull', qty: 2, cents: 950 },
  { id: 'hardware', name: 'Bolt set, M8', qty: 16, cents: 65 },
];
const columns = [
  { id: 'name', label: 'Material' },
  { id: 'qty', label: 'Qty', numeric: true },
  { id: 'price', label: 'Each', numeric: true },
  { id: 'amount', label: 'Cost', numeric: true },
];

function money(cents: number) {
  return '$' + (cents / 100).toFixed(2);
}

function CartBudget() {
  const [lines, setLines] = useState(stock);
  const total = lines.reduce((sum, line) => sum + line.qty * line.cents, 0);
  const rows = lines.map(({ id, name, qty, cents }): EditableGridRow => {
    function update(values: Partial<(typeof stock)[number]>) {
      setLines((previous) =>
        previous.map((line) => (line.id === id ? { ...line, ...values } : line)),
      );
    }
    return {
      id,
      cells: {
        name: {
          value: name,
          validate: (value) => (value.trim() ? undefined : 'Enter a material name.'),
          onCommit: (value) => update({ name: value.trim() }),
        },
        qty: {
          type: 'number',
          value: qty,
          validate: (value) =>
            Number.isInteger(value) && value >= 1 && value <= 999
              ? undefined
              : 'Use a whole quantity from 1 to 999.',
          onCommit: (value) => update({ qty: value }),
        },
        price: {
          type: 'number',
          value: cents / 100,
          display: money(cents),
          validate: (value, draft) =>
            value >= 0 && value < 10000 && !/[.,]\d{3}/.test(draft)
              ? undefined
              : 'Enter 0 to 9999.99 with at most two decimal places.',
          onCommit: (value) => update({ cents: Math.round(value * 100) }),
        },
        amount: { type: 'number', value: qty * cents, display: money(qty * cents) },
      },
    };
  });

  return (
    <>
      <EditableGrid
        caption="Rolling workshop cart · Materials (USD)"
        columns={columns}
        rows={rows}
        labels={{
          navigate: 'Edit a material, quantity or unit price by tapping or pressing Enter.',
        }}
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
        <strong>{money(total)}</strong>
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
