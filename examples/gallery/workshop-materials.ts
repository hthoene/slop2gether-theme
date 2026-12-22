import type { EditableGridRow } from '@slop2gether/react';

export const cart = [
  { id: 'deck', name: 'Birch ply, 18 mm', qty: 3, cents: 4860 },
  { id: 'frame', name: 'Pine rail, 2.4 m', qty: 8, cents: 825 },
  { id: 'wheels', name: 'Locking caster', qty: 4, cents: 1475 },
  { id: 'handles', name: 'Recessed pull', qty: 2, cents: 950 },
  { id: 'hardware', name: 'Bolt set, M8', qty: 16, cents: 65 },
];
export const columns = [
  { id: 'name', label: 'Material' },
  { id: 'qty', label: 'Qty', numeric: true },
  { id: 'price', label: 'Each', numeric: true },
  { id: 'amount', label: 'Cost', numeric: true },
];

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function money(cents: number) {
  return usd.format(cents / 100);
}

export type Material = (typeof cart)[number];
export type UpdateMaterials = (change: (lines: Material[]) => Material[]) => void;

export function materialCost(lines: Material[]) {
  return lines.reduce((sum, line) => sum + line.qty * line.cents, 0);
}

export function materialRows(lines: Material[], setLines: UpdateMaterials) {
  return lines.map(({ id, name, qty, cents }): EditableGridRow => {
    function update(values: Partial<Material>) {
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
        amount: { type: 'number', value: (qty * cents) / 100, display: money(qty * cents) },
      },
    };
  });
}
