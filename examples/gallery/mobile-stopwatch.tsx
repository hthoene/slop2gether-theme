import { useEffect, useId, useRef, useState } from 'react';
import { Button, Dialog, LapTimes, Notice, formatLapTime } from '@slop2gether/react';
import { RunHistory, useRunHistory } from './run-history';
import { LapTarget } from './lap-target';

const styles = `
  .bendline {
    container-type: inline-size;
    max-inline-size: 24rem;
    margin-inline: auto;
    padding: var(--s2g-space-4);
    background: var(--s2g-page);
    border: var(--s2g-border-width) solid var(--s2g-border);
    border-radius: var(--s2g-radius-lg);
    font-size: 1rem;
    font-variant-numeric: tabular-nums;
    --s2g-control-height: 3rem;
    --s2g-lap-times-height: clamp(10rem, 38svh, 19rem);
  }
  .bendline header, .bendline header strong, .bendline-current {
    display: flex;
    align-items: center;
    gap: var(--s2g-space-2);
  }
  .bendline header {
    justify-content: space-between;
    flex-wrap: wrap;
    padding-block-end: var(--s2g-space-3);
    border-block-end: var(--s2g-border-width) solid var(--s2g-border);
  }
  .bendline header strong {
    font-size: var(--s2g-font-size-lg);
    letter-spacing: -0.035em;
  }
  .bendline header span, .bendline-status, .bendline-empty {
    color: var(--s2g-text-secondary);
    font-size: 0.875rem;
  }
  .bendline-status {
    text-align: center;
    margin-block-start: var(--s2g-space-6);
  }
  .bendline-total {
    text-align: center;
    block-size: min(23.75cqi, 5.625rem);
    align-content: center;
    font-size: min(19cqi, 4.5rem);
    font-weight: var(--s2g-weight-medium);
    line-height: var(--s2g-line-height-tight);
    white-space: nowrap;
  }
  .bendline-total[data-long] { font-size: 15cqi; }
  .bendline-current {
    justify-content: center;
    gap: var(--s2g-space-3);
    font-size: var(--s2g-font-size-lg);
  }
  .bendline-current span { color: var(--s2g-text-secondary); }
  .bendline-actions {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(0, 1fr);
    gap: var(--s2g-space-3);
    margin-block-start: var(--s2g-space-6);
  }
  .bendline > .s2g-button {
    inline-size: 100%;
    margin-block: var(--s2g-space-2);
    border-color: transparent;
    font-variant-numeric: tabular-nums;
    font-size: 0.875rem;
  }
  .bendline-empty {
    text-align: center;
    padding: var(--s2g-space-6) var(--s2g-space-2);
    border-block-start: var(--s2g-border-width) solid var(--s2g-border);
    text-wrap: balance;
  }
  .bendline-announcement {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  @container (width < 19rem) {
    .bendline-actions { gap: var(--s2g-space-1); }
    .bendline-actions .s2g-button { font-size: 0.875rem; padding-inline: var(--s2g-space-1); }
  }
  @container (width < 13rem) {
    .bendline-actions { grid-auto-flow: row; }
  }
`;

type Clock = { elapsed: number; started: number | null };
const initial: Clock = { elapsed: 0, started: null };

function elapsedMs({ elapsed, started }: Clock, now: number) {
  return started === null ? elapsed : elapsed + Math.max(0, now - started);
}

function Readout({ clock, laps }: { clock: Clock; laps: number[] }) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (clock.started === null) return;
    let frame: number;
    function refresh(timestamp: number) {
      setNow(timestamp);
      frame = requestAnimationFrame(refresh);
    }
    frame = requestAnimationFrame(refresh);
    return () => cancelAnimationFrame(frame);
  }, [clock.started]);

  const previous = laps.at(-1) ?? 0;
  const total = Math.max(previous, elapsedMs(clock, now));
  return (
    <div role="timer" aria-label="Total time and current lap">
      <div className="bendline-total" data-long={total >= 6000000 || undefined}>
        {formatLapTime(total)}
      </div>
      <div className="bendline-current">
        <span>Lap {laps.length + 1}</span>
        {formatLapTime(total, previous)}
      </div>
    </div>
  );
}

export function MobileStopwatch() {
  const [session, setSession] = useState<Clock | null>(null);
  const clock = session ?? initial;
  const [targetMs, setTargetMs] = useState<number>();
  const [laps, setLaps] = useState<number[]>([]);
  const dialog = useRef<HTMLDialogElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const title = useId();
  const running = clock.started !== null;
  const paused = !running && session !== null;
  const last = laps.at(-1);
  const { runs, save, remove } = useRunHistory();
  const saved = paused && runs.find((run) => run.laps === laps && run.elapsed === clock.elapsed);

  function toggleClock() {
    const now = performance.now();
    setSession({ elapsed: elapsedMs(clock, now), started: running ? null : now });
  }

  function recordLap() {
    const total = elapsedMs(clock, performance.now());
    setLaps([...laps, total]);
    results.current?.scrollTo(0, 0);
  }

  function reset() {
    dialog.current?.close();
    setSession(null);
    setLaps([]);
    toggle.current?.focus();
  }

  return (
    <section className="bendline" aria-label="Bendline stopwatch">
      <style>{styles}</style>
      <header>
        <strong>
          <svg width="35" height="24" viewBox="0 0 35 24" fill="none" aria-hidden="true">
            <g stroke="currentColor" strokeWidth="1.8" transform="translate(5 0) skewX(-12)">
              <rect x="1" y="2" width="28" height="20" rx="10" />
              <rect x="5" y="6" width="20" height="12" rx="6" />
              <path d="M15 2v4" />
            </g>
          </svg>
          Bendline
        </strong>
        <span>400 m track</span>
      </header>
      <div className="bendline-status" role="status">
        {running ? 'Running' : paused ? 'Paused' : 'Ready'}
        {saved && (saved.temporary ? ' · Saved for now' : ' · Saved on this device')}
        <span className="bendline-announcement">
          {last !== undefined && ` Lap ${laps.length} in ${formatLapTime(last, laps.at(-2))}`}
        </span>
      </div>
      <Readout clock={clock} laps={laps} />
      <div className="bendline-actions">
        <Button
          disabled={!running && !paused}
          onClick={paused ? () => dialog.current?.showModal() : recordLap}
        >
          {paused ? 'Reset' : 'Lap'}
        </Button>
        {paused && (
          <Button
            aria-disabled={!!saved}
            onClick={() => save({ elapsed: clock.elapsed, laps, targetMs })}
          >
            {saved ? 'Saved' : 'Save run'}
          </Button>
        )}
        <Button ref={toggle} variant="primary" onClick={toggleClock}>
          {running ? 'Pause' : paused ? 'Resume' : 'Start'}
        </Button>
      </div>
      {runs.some((run) => run.temporary) && (
        <Notice role="alert" variant="warning" label="Browser storage unavailable">
          Temporary runs disappear when you leave this example or reload the page.
        </Notice>
      )}
      <LapTarget targetMs={targetMs} onChange={setTargetMs} />
      {laps.length ? (
        <LapTimes ref={results} label="Completed laps" totalsMs={laps} targetMs={targetMs} />
      ) : (
        <p className="bendline-empty">Tap Lap each time you cross the finish line.</p>
      )}
      <RunHistory runs={runs} remove={remove} />
      <Dialog ref={dialog} aria-labelledby={title}>
        <h3 id={title} className="s2g-dialog-title">
          Reset stopwatch?
        </h3>
        <p className="s2g-dialog-description">
          This clears the timer and current laps. Saved runs stay in your history.
        </p>
        <div className="s2g-dialog-actions">
          <Button onClick={() => dialog.current?.close()}>Cancel</Button>
          <Button variant="destructive" onClick={reset}>
            Reset stopwatch
          </Button>
        </div>
      </Dialog>
    </section>
  );
}
