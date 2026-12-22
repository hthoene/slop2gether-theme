import { useState } from 'react';
import { Button, Select, formatLapTime } from '@slop2gether/react';
import type { SavedRun } from './run-history';

const styles = `
  .bendline-compare {
    display: grid;
    gap: var(--s2g-space-2);
    margin-block-end: var(--s2g-space-3);
  }
  .bendline-choice {
    display: grid;
    grid-template-columns: 1em minmax(0, 1fr);
    gap: var(--s2g-space-2);
    align-items: center;
    font-weight: var(--s2g-weight-medium);
  }
  .bendline-choice .s2g-select {
    font-variant-numeric: tabular-nums;
    font-weight: var(--s2g-weight-normal);
  }
  .bendline-compare :is(th, td) {
    padding: var(--s2g-space-2) var(--s2g-space-1);
    white-space: nowrap;
  }
  .bendline-compare td { inline-size: auto; }
  .bendline-compare tbody tr:first-child > * { font-weight: var(--s2g-weight-bold); }
  @container (width < 17rem) {
    .bendline-compare :is(th, td) { padding-inline: calc(var(--s2g-space-1) / 2); }
  }
`;

function split(run: SavedRun, index: number) {
  const end = run.laps[index];
  if (end === undefined) return undefined;
  return Math.floor(end / 10) - Math.floor((run.laps[index - 1] ?? 0) / 10);
}

function comparisonRow(label: string | number, a: number | undefined, b: number | undefined) {
  const delta = a === undefined || b === undefined ? undefined : b - a;
  return (
    <tr key={label}>
      <th scope="row">{label}</th>
      <td>{a === undefined ? '—' : formatLapTime(a * 10)}</td>
      <td>{b === undefined ? '—' : formatLapTime(b * 10)}</td>
      <td>{delta === undefined ? '—' : (delta > 0 ? '+' : '') + (delta / 100).toFixed(2)}</td>
    </tr>
  );
}

function ComparisonTable({ a, b }: { a: SavedRun; b: SavedRun }) {
  const count = Math.max(a.laps.length, b.laps.length);
  return (
    <>
      <div className="s2g-lap-times" role="region" aria-label="Run comparison" tabIndex={0}>
        <table aria-label="Total and individual lap times">
          <thead>
            <tr>
              <th scope="col">Lap</th>
              <th scope="col">Run A</th>
              <th scope="col">Run B</th>
              <th scope="col">B − A (s)</th>
            </tr>
          </thead>
          <tbody>
            {comparisonRow('Total', Math.floor(a.elapsed / 10), Math.floor(b.elapsed / 10))}
            {Array.from({ length: count }, (_, i) =>
              comparisonRow(i + 1, split(a, i), split(b, i)),
            )}
          </tbody>
        </table>
      </div>
      <small>
        A negative difference means B took less time.
        {a.laps.length !== b.laps.length && ' A dash (—) means no matching lap.'}
        {!count && ' Neither run has recorded laps.'}
      </small>
    </>
  );
}

const timestamp = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

export function RunComparison({ runs }: { runs: SavedRun[] }) {
  const [selection, setSelection] = useState<[SavedRun, SavedRun]>();
  const pair = selection?.every((run) => runs.includes(run)) ? selection : undefined;
  const labels = pair ? runs.map(({ date }) => timestamp.format(date)) : [];
  const numbered = new Set(labels).size !== labels.length;

  return (
    <div className="bendline-compare">
      <style>{styles}</style>
      <Button
        aria-expanded={!!pair}
        onClick={() => setSelection(pair ? undefined : [runs[1], runs[0]])}
      >
        {pair ? 'Close comparison' : 'Compare runs'}
      </Button>
      {pair && (
        <>
          {pair.map((run, i) => (
            <div className="bendline-choice" key={i}>
              {i === 0 ? 'A' : 'B'}
              <Select
                aria-label={i === 0 ? 'Run A' : 'Run B'}
                ignoreAccents
                value={run.date}
                onChange={(event) => {
                  const next = runs[event.currentTarget.selectedIndex];
                  const other = pair[1 - i] === next ? run : pair[1 - i];
                  setSelection(i === 0 ? [next, other] : [other, next]);
                }}
              >
                {runs.map(({ date }, index) => (
                  <option key={date} value={date}>
                    {numbered && `#${runs.length - index} · `}
                    {labels[index]}
                  </option>
                ))}
              </Select>
            </div>
          ))}
          <ComparisonTable a={pair[0]} b={pair[1]} />
        </>
      )}
    </div>
  );
}
