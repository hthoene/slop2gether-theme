'use client';

import {
  forwardRef,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  goToLiveEntry,
  liveReportTexts as themeTexts,
} from '@slop2gether/theme/components/live-report.mjs';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { useTexts } from './language.js';
import { TextLink } from './text-link.js';

export const liveReportTexts = {
  ...themeTexts,
  summaryHeading: 'What we know' as ReactNode,
};

export type LiveReportEntry = {
  id: string;
  dateTime: string;
  /** Visible time in the reader's language, such as “14.20”. */
  timeLabel: string;
  heading?: ReactNode;
  content: ReactNode;
  /** The entry's own address. Turns the time into a link. */
  href?: string;
};

export type LiveReportProps = Omit<ControlProps<'section'>, 'children'> & {
  /** Newest first. Entries added at the start wait until the reader asks for them. */
  entries: readonly LiveReportEntry[];
  /** The state of things for someone who arrives now. Changes together with new entries. */
  summary?: ReactNode;
  summaryHeading?: ReactNode;
  headingAs?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  /** Replaces the time of the latest entry, for example once the report has ended. */
  status?: ReactNode;
  labels?: Partial<Omit<typeof liveReportTexts, 'summaryHeading'>>;
};

/** Holds back entries that arrived on top of the ones the reader already has. */
function useArrivals(entries: readonly LiveReportEntry[], summary: ReactNode, status: ReactNode) {
  const ids = () => new Set(entries.map(({ id }) => id));
  const [seen, setSeen] = useState(ids);
  const [held, setHeld] = useState({ summary, status });
  const first = entries.findIndex(({ id }) => seen.has(id));
  // Nothing in common with what was shown means a first entry or another report.
  if (first < 0 && entries.length) setSeen(ids());
  const waiting = Math.max(first, 0);
  if (!waiting && (held.summary !== summary || held.status !== status)) {
    setHeld({ summary, status });
  }
  return {
    ...held,
    waiting,
    shown: entries.slice(waiting),
    show: () => setSeen(ids()),
  };
}

export const LiveReport = forwardRef<HTMLElement, LiveReportProps>(function LiveReport(
  {
    entries,
    summary,
    summaryHeading,
    headingAs: Heading = 'h2',
    status,
    labels,
    className,
    ...props
  },
  ref,
) {
  const texts = useTexts('LiveReport', liveReportTexts, { ...labels, summaryHeading });
  const section = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const [asked, setAsked] = useState(0);
  useImperativeHandle(ref, () => section.current!, []);
  const current = useArrivals(entries, summary, status);
  const { shown, waiting } = current;
  const latest = shown[0]?.timeLabel;

  useLayoutEffect(() => {
    const newest = list.current?.querySelector<HTMLElement>(':scope > li');
    if (asked && newest) goToLiveEntry(newest);
  }, [asked]);

  function show() {
    current.show();
    setAsked((times) => times + 1);
  }

  return (
    <section {...props} ref={section} className={classes('s2g-live-report', className)}>
      {current.summary != null && (
        <div className="s2g-live-report-summary">
          <Heading>{texts.summaryHeading}</Heading>
          {current.summary}
        </div>
      )}
      <div className="s2g-live-report-status">
        <p>{current.status ?? (latest && texts.latest(latest))}</p>
        <Button hidden={!waiting} onClick={show}>
          {texts.show(waiting)}
        </Button>
        <span role="status">{waiting ? texts.waiting(waiting) : ''}</span>
      </div>
      <ol role="list" ref={list}>
        {shown.map(({ id, dateTime, timeLabel, heading, content, href }) => {
          const time = <time dateTime={dateTime}>{timeLabel}</time>;
          return (
            <li key={id} data-entry={id} tabIndex={-1}>
              {href ? <TextLink href={href}>{time}</TextLink> : time}
              <div>
                {heading != null && <Heading>{heading}</Heading>}
                {content}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
});
