import { useLayoutEffect, useRef, useState } from 'react';
import { Button, DataTable, Dialog, type PivotCell, PivotTable } from '@slop2gether/react';
import type { Example } from './gallery';

const runs = [
  { name: 'Harbor map', paper: 'Bond', ink: 'Blue', format: 'A3', copies: 180 },
  { name: 'Orchard labels', paper: 'Kraft', ink: 'Red', format: 'A4', copies: 70 },
  { name: 'Tide cards', paper: 'Linen', ink: 'Blue', format: 'A5', copies: 50 },
  { name: 'Fern studies', paper: 'Bond', ink: 'Moss', format: 'A5', copies: 240 },
  { name: 'Night ferry poster', paper: 'Bond', ink: 'Blue', format: 'A3', copies: 100 },
  { name: 'Cinema tickets', paper: 'Linen', ink: 'Red', format: 'A5', copies: 300 },
  { name: 'Seed envelopes', paper: 'Kraft', ink: 'Moss', format: 'A4', copies: 60 },
  { name: 'River atlas', paper: 'Kraft', ink: 'Blue', format: 'A3', copies: 125 },
  { name: 'Studio flyers', paper: 'Bond', ink: 'Red', format: 'A4', copies: 90 },
  { name: 'Garden notes', paper: 'Linen', ink: 'Moss', format: 'A5', copies: 150 },
];

type Run = (typeof runs)[number];
const formatNumber = new Intl.NumberFormat('en').format;

function JobDetails({ cell, close }: { cell: PivotCell<Run>; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    dialog.current?.showModal();
  }, []);

  const jobs = cell.items.length;
  const copies = cell.items.reduce((sum, run) => sum + run.copies, 0);
  const scope = [cell.row, cell.column].filter(Boolean).join(' · ') || 'All runs';
  return (
    <Dialog ref={dialog} aria-label={`Print jobs · ${scope}`} onClose={close}>
      <div className="s2g-dialog-header">
        <h3 className="s2g-dialog-title">Print jobs</h3>
        <Button onClick={() => dialog.current?.close()}>Close</Button>
      </div>
      <DataTable caption={scope} stickyColumnHeaders stickyFooter>
        <thead>
          <tr>
            <th scope="col">Print job</th>
            <th scope="col" data-numeric>
              Copies
            </th>
          </tr>
        </thead>
        <tbody>
          {cell.items.map((run) => (
            <tr key={run.name}>
              <th scope="row">
                {run.name}
                <small style={{ display: 'block', color: 'var(--s2g-text-secondary)' }}>
                  {run.format} · {run.ink} on {run.paper}
                </small>
              </th>
              <td data-numeric>{formatNumber(run.copies)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">
              {jobs} {jobs === 1 ? 'job' : 'jobs'}
            </th>
            <td data-numeric>{formatNumber(copies)}</td>
          </tr>
        </tfoot>
      </DataTable>
    </Dialog>
  );
}

function PressReport() {
  const [cell, setCell] = useState<PivotCell<Run>>();
  const [value, setValue] = useState({ row: 'paper', column: 'ink', measure: 'copies' });
  return (
    <>
      <PivotTable
        caption="Risograph runs"
        items={runs}
        dimensions={[
          { value: 'paper', label: 'Paper', group: (run) => run.paper },
          { value: 'ink', label: 'Ink', group: (run) => run.ink },
          { value: 'format', label: 'Format', group: (run) => run.format },
        ]}
        measures={[
          { value: 'jobs', label: 'Jobs' },
          {
            value: 'copies',
            label: 'Copies',
            amount: (run) => run.copies,
            format: formatNumber,
          },
        ]}
        value={value}
        onValueChange={setValue}
        onCellSelect={setCell}
        labels={{ details: 'Show print jobs' }}
      />
      {cell && <JobDetails cell={cell} close={() => setCell(undefined)} />}
    </>
  );
}

export default {
  group: 'Data',
  fullWidth: true,
  render: PressReport,
  icon: 'M3 4h18v16H3z M3 9h18 M9 4v16 M3 15h18 M15 9v11',
} satisfies Example;
