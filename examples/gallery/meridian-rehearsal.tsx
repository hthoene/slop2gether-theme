import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Button } from '@slop2gether/react';
import { Frame, type Slide } from './meridian-slides';

export function RehearsalTimer() {
  const [start, setStart] = useState<number | null>(() => performance.now());
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (start === null) return;
    const interval = window.setInterval(() => setElapsed(performance.now() - start), 250);
    return () => window.clearInterval(interval);
  }, [start]);

  function toggle() {
    const now = performance.now();
    if (start === null) {
      setStart(now - elapsed);
    } else {
      setElapsed(now - start);
      setStart(null);
    }
  }

  const seconds = Math.floor(elapsed / 1000);
  const time = [Math.floor(seconds / 60), seconds % 60].map((n) => String(n).padStart(2, '0'));
  return (
    <div className="meridian-time">
      <strong>Rehearsal</strong>
      <span role="timer" aria-label="Elapsed time">
        {time.join(':')}
      </span>
      <Button onClick={toggle}>{start === null ? 'Resume' : 'Pause'}</Button>
    </div>
  );
}

export function Rehearsal({ slide, next }: { slide: Slide; next?: Slide }) {
  const notes = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    notes.current?.scrollTo(0, 0);
  }, [slide.id]);

  return (
    <div className="meridian-rehearsal">
      <div aria-live="polite" aria-atomic="true">
        <Frame slide={slide} />
      </div>
      <div className="meridian-cues">
        <div className="meridian-next">
          {next && <Frame slide={next} />}
          <div>
            <strong>{next ? 'Next slide' : 'End of presentation'}</strong>
            {next && <div>{next.title.trim() || 'Untitled slide'}</div>}
          </div>
        </div>
        <strong>Speaker notes</strong>
        <div
          className="meridian-notes"
          role="region"
          aria-label="Speaker notes"
          ref={notes}
          tabIndex={0}
          onKeyDown={(event) => {
            const region = event.currentTarget;
            if (region.scrollHeight <= region.clientHeight) return;
            if (['ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'].includes(event.key)) {
              event.stopPropagation();
            }
          }}
        >
          {slide.notes.trim() || 'No notes for this slide.'}
        </div>
      </div>
    </div>
  );
}

export const rehearsalStyles = `
  .meridian-practice.s2g-dialog {
    --s2g-dialog-width: min(96vi, max(40rem, (100dvb - 8rem) * 2.4));
    container: meridian / inline-size;
    padding: clamp(var(--s2g-space-2), 1.5vi, var(--s2g-space-5));
    gap: var(--s2g-space-3);
  }
  .meridian-rehearsal {
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
    gap: var(--s2g-space-5);
  }
  .meridian-cues {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto auto minmax(5rem, 1fr);
    gap: var(--s2g-space-2);
  }
  .meridian-next {
    display: grid;
    gap: var(--s2g-space-2);
    padding-block-end: var(--s2g-space-3);
    margin-block-end: var(--s2g-space-1);
    border-block-end: var(--s2g-border-width) solid var(--s2g-border);
  }
  .meridian-next strong { color: var(--s2g-text-secondary); }
  .meridian-notes {
    contain: size;
    white-space: pre-wrap;
    font-size: var(--s2g-font-size-lg);
    overflow: auto;
  }
  .meridian-time {
    display: flex;
    align-items: center;
    gap: var(--s2g-space-3);
    margin-inline-end: auto;
  }
  .meridian-time span { font-size: var(--s2g-font-size-lg); }
  .meridian-time button { min-inline-size: 5.5rem; }
  @container meridian (width < 56rem) {
    .meridian-rehearsal {
      grid-template-columns: minmax(0, 1fr);
      gap: var(--s2g-space-3);
    }
    .meridian-cues { grid-template-rows: auto auto 5lh; }
    .meridian-next {
      grid-template-columns: 30% 1fr;
      align-items: center;
    }
    .meridian-next > div:only-child { grid-column: 1 / -1; }
    .meridian-notes { font-size: 1rem; }
  }
  @container meridian (width < 32rem) {
    .meridian-next { grid-template-columns: 18% 1fr; }
    .meridian-cues { gap: var(--s2g-space-1); }
    .meridian-time { flex-basis: 100%; justify-content: space-between; }
    .meridian-rehearsal .meridian-layout { min-block-size: 104cqi; }
    .meridian-rehearsal .meridian-layout > img { height: 45cqi; }
    .meridian-rehearsal .meridian-copy { padding: 4cqi; gap: 2cqi; }
  }
`;
