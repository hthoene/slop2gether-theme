import { EditableGrid, SelectionSummary } from '@slop2gether/react';
import type { Example } from './gallery';

const cuts = [
  [860, 12, 0],
  [740, 8, 2],
  [620, 6, null],
  [450, 10, 3],
] as const;

function RailCuts() {
  return (
    <EditableGrid
      caption="Oak rails · Cutting list"
      columns={[
        { id: 'length', label: 'Cut (mm)', numeric: true },
        { id: 'order', label: 'Ordered', numeric: true },
        { id: 'stock', label: 'In stock', numeric: true },
      ]}
      rows={cuts.map(([length, order, stock]) => ({
        id: String(length),
        cells: {
          length: { type: 'number', value: length },
          order: { type: 'number', value: order },
          stock: stock === null ? { value: '', display: '—' } : { type: 'number', value: stock },
        },
      }))}
      labels={{ navigate: 'Drag or use Extend to compare cuts. A dash means stock is unknown.' }}
      renderSelection={(columns) => <SelectionSummary columns={columns} />}
    />
  );
}

export default {
  group: 'Data',
  render: RailCuts,
  icon: 'M3 4h18v16H3z M3 9h18 M3 15h18 M10 4v11 M16 4v11 M14 18h5',
  fullWidth: true,
} satisfies Example;
