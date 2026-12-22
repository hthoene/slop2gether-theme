import type { EditableGridRow, EditableGridSelectionColumn } from '@slop2gether/react';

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

export function materialSelection(selected: readonly EditableGridSelectionColumn[]) {
  return selected.map((column) => {
    if (column.id !== 'price' && column.id !== 'amount') return column;
    return {
      ...column,
      label: column.label + ' (USD)',
      values: column.values.map((value) =>
        typeof value === 'number' ? Math.round(value * 100) : value,
      ),
      format: money,
    };
  });
}

export type Material = (typeof cart)[number];
export type UpdateMaterials = (change: (lines: Material[]) => Material[]) => void;

export function materialCost(lines: Pick<Material, 'qty' | 'cents'>[]) {
  return lines.reduce((sum, line) => sum + line.qty * line.cents, 0);
}

export function validateName(value: string) {
  return value.trim() ? undefined : 'Enter a material name.';
}

export function validateQuantity(value: number) {
  if (!Number.isInteger(value) || value < 1 || value > 999) {
    return 'Use a whole quantity from 1 to 999.';
  }
}

export function validatePrice(value: number, draft: string) {
  if (!(value >= 0 && value < 10000) || /[.,]\d{3}/.test(draft)) {
    return 'Enter 0 to 9999.99 with at most two decimal places.';
  }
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
          validate: validateName,
          onCommit: (value) => update({ name: value.trim() }),
        },
        qty: {
          type: 'number',
          value: qty,
          validate: validateQuantity,
          onCommit: (value) => update({ qty: value }),
        },
        price: {
          type: 'number',
          value: cents / 100,
          display: money(cents),
          validate: validatePrice,
          onCommit: (value) => update({ cents: Math.round(value * 100) }),
        },
        amount: { type: 'number', value: (qty * cents) / 100, display: money(qty * cents) },
      },
    };
  });
}

export type Project = {
  id: string;
  title: string;
  lines: Material[];
  budget?: number;
  draft?: string;
};

export const projects: Project[] = [
  { id: 'cart', title: 'Rolling cart', budget: 35000, lines: cart },
  {
    id: 'benches',
    title: 'Workbenches',
    budget: 60000,
    lines: [
      { id: 'tops', name: 'Beech top, 1.8 m', qty: 2, cents: 16500 },
      { id: 'legs', name: 'Steel trestle', qty: 4, cents: 4250 },
      { id: 'vise', name: 'Bench vise, 6 in', qty: 2, cents: 6875 },
      { id: 'screws', name: 'Lag screw, M10', qty: 24, cents: 80 },
    ],
  },
  {
    id: 'wall',
    title: 'Tool wall',
    lines: [
      { id: 'board', name: 'Plywood pegboard', qty: 3, cents: 3250 },
      { id: 'strip', name: 'Spacer strip, 2 m', qty: 6, cents: 420 },
      { id: 'hooks', name: 'Steel hook, 50 mm', qty: 18, cents: 145 },
      { id: 'bins', name: 'Parts bin', qty: 8, cents: 575 },
      { id: 'anchors', name: 'Wall anchor', qty: 12, cents: 55 },
    ],
  },
];

export function projectCosts(sheets: Project[]) {
  return sheets.map(({ id, title, lines, budget }) => ({
    id,
    label: title,
    cost: materialCost(lines),
    budget,
  }));
}

export function titleTaken(sheets: Project[], title: string, except?: string) {
  return sheets.some(
    (sheet) => sheet.id !== except && sheet.title.toLowerCase() === title.toLowerCase(),
  );
}

export function availableTitle(sheets: Project[], base: string) {
  let title = base;
  for (let i = 2; titleTaken(sheets, title); i++) title = base + ' ' + i;
  return title;
}
