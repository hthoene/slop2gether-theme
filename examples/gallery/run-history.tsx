import { useId, useRef, useState } from 'react';
import { Button, Dialog, LapTimes, Notice, formatLapTime } from '@slop2gether/react';
import { RunComparison } from './run-comparison';

type Run = { elapsed: number; laps: number[]; targetMs?: number };
export type SavedRun = Run & { date: number; temporary?: boolean };
const prefix = 's2g-gallery-bendline-v1-';

function validTime(value: unknown): value is number {
  return typeof value === 'number' && value >= 0 && value <= Number.MAX_SAFE_INTEGER;
}

function isRun(value: unknown): value is Run {
  if (!value || typeof value !== 'object') return false;
  const { elapsed, laps, targetMs } = value as Record<string, unknown>;
  return (
    validTime(elapsed) &&
    (targetMs === undefined || (validTime(targetMs) && targetMs > 0)) &&
    Array.isArray(laps) &&
    laps.every((lap, i) => validTime(lap) && lap <= elapsed && (!i || lap >= laps[i - 1]))
  );
}

function runKeys() {
  return Object.keys(localStorage).filter((key) => key.startsWith(prefix));
}

function loadRuns() {
  const runs: SavedRun[] = [];
  try {
    for (const key of runKeys()) {
      const date = Number(key.slice(prefix.length));
      if (key !== prefix + date || new Date(date).getTime() !== date) continue;
      try {
        const run: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
        if (isRun(run)) runs.push({ ...run, date, temporary: false });
      } catch {
        // A damaged record should not hide earlier runs.
      }
    }
  } catch {
    // Saving still works in memory when the browser blocks storage.
  }
  return runs.sort((a, b) => b.date - a.date);
}

export function resetRuns() {
  try {
    for (const key of runKeys()) localStorage.removeItem(key);
  } catch {
    // The gallery also remounts the stopwatch to clear temporary runs.
  }
}

export function useRunHistory() {
  const [runs, setRuns] = useState(loadRuns);

  function save(run: Run) {
    let date = Date.now();
    while (runs.some((item) => item.date === date)) date++;
    let temporary = false;
    try {
      localStorage.setItem(prefix + date, JSON.stringify(run));
    } catch {
      temporary = true;
    }
    setRuns([{ ...run, date, temporary }, ...runs]);
  }

  function remove(run: SavedRun) {
    if (!run.temporary) {
      try {
        localStorage.removeItem(prefix + run.date);
      } catch {
        return false;
      }
    }
    setRuns(runs.filter((item) => item !== run));
    return true;
  }

  return { runs, save, remove };
}

const styles = `
  .bendline-history {
    margin-block-start: var(--s2g-space-5);
    --s2g-disclosure-inset: 0;
  }
  .bendline-history > h3 {
    font-size: 1rem;
    margin: 0 0 var(--s2g-space-2);
  }
  .bendline-history details {
    border: 0;
    border-block-start: var(--s2g-border-width) solid var(--s2g-border);
    border-radius: 0;
    background: transparent;
  }
  .bendline-history summary {
    padding-inline: var(--s2g-space-1);
    font-size: min(1rem, 6.5cqi);
  }
  .bendline-history summary > span {
    display: grid;
    gap: var(--s2g-space-1);
  }
  .bendline-history summary > span:last-child {
    margin-inline-start: auto;
    text-align: end;
  }
  .bendline-history small, .bendline-history > p, .bendline-history details p {
    color: var(--s2g-text-secondary);
    font-size: 0.875rem;
    font-weight: var(--s2g-weight-normal);
  }
  .bendline-history > p, .bendline-history details p { margin: 0 0 var(--s2g-space-3); }
  .bendline-history details button {
    inline-size: 100%;
    margin-block-start: var(--s2g-space-3);
  }
`;

function runDate(date: number) {
  return new Date(date).toLocaleDateString('en-GB', { dateStyle: 'medium' });
}

function runTime(date: number) {
  return new Date(date).toLocaleTimeString('en-GB');
}

function RunRow({ run, onDelete }: { run: SavedRun; onDelete: () => void }) {
  const [open, setOpen] = useState(false);
  const { date, elapsed, laps, targetMs } = run;
  return (
    <details className="s2g-disclosure" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>
        <span>
          {runDate(date)}
          <small>
            {runTime(date)}
            {run.temporary && ' · Temporary'}
          </small>
        </span>
        <span>
          <span>
            <span className="bendline-announcement">Total </span>
            {formatLapTime(elapsed)}
          </span>
          <small>
            {laps.length} {laps.length === 1 ? 'lap' : 'laps'}
          </small>
        </span>
      </summary>
      {open && (
        <div>
          <p>{targetMs ? `Lap target · ${formatLapTime(targetMs)}` : 'No lap target'}</p>
          <LapTimes
            label={`Laps on ${runDate(date)} at ${runTime(date)}`}
            totalsMs={laps}
            targetMs={targetMs}
          />
          <Button aria-haspopup="dialog" onClick={onDelete}>
            Delete run
          </Button>
        </div>
      )}
    </details>
  );
}

type HistoryProps = Pick<ReturnType<typeof useRunHistory>, 'runs' | 'remove'>;

export function RunHistory({ runs, remove }: HistoryProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<SavedRun>();
  const [failed, setFailed] = useState(false);
  const title = useId();

  function confirm() {
    if (!selected || !remove(selected)) {
      setFailed(true);
      return;
    }
    const rows = heading.current?.parentElement?.querySelectorAll('summary');
    const index = runs.indexOf(selected);
    dialog.current?.close();
    (rows?.[index + 1] ?? rows?.[index - 1] ?? heading.current)?.focus();
    setSelected(undefined);
  }

  return (
    <section className="bendline-history" aria-label="Run history">
      <style>{styles}</style>
      <h3 ref={heading} tabIndex={-1}>
        Run history
      </h3>
      {!runs.length && <p>Pause and save a run to see it here.</p>}
      {runs.length >= 2 && <RunComparison runs={runs} />}
      {runs.map((run) => (
        <RunRow
          key={run.date}
          run={run}
          onDelete={() => {
            setSelected(run);
            setFailed(false);
            dialog.current?.showModal();
          }}
        />
      ))}
      <Dialog ref={dialog} aria-labelledby={title}>
        <h3 className="s2g-dialog-title" id={title}>
          Delete saved run?
        </h3>
        {selected && (
          <p className="s2g-dialog-description">
            The {formatLapTime(selected.elapsed)} run from {runDate(selected.date)} at{' '}
            {runTime(selected.date)} will be permanently removed.
          </p>
        )}
        {failed && (
          <Notice role="alert" variant="error" label="Run still saved">
            Check browser storage and try again.
          </Notice>
        )}
        <div className="s2g-dialog-actions">
          <Button onClick={() => dialog.current?.close()}>Cancel</Button>
          <Button variant="destructive" onClick={confirm}>
            Delete run
          </Button>
        </div>
      </Dialog>
    </section>
  );
}
