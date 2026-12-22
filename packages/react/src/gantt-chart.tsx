'use client';

import { forwardRef, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { isCalendarDate } from '@slop2gether/theme/components/date-field.mjs';
import { day, dependencies, type Task } from './gantt-dependencies.js';
import { GanttProposal } from './gantt-proposal.js';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { useLocale, useTexts } from './language.js';

export type GanttChartItem = {
  id: string;
  title: string;
  start: string;
  duration: number;
  dependsOn?: readonly string[];
};

export const ganttChartTexts = {
  affected: 'Affected work',
  current: 'Current dates',
  proposed: 'Proposed dates',
  apply: 'Apply all changes',
  blocked: 'Cannot apply changes. Dates extend beyond the chart to',
  after: 'After',
  next: 'Followed by',
  earliest: 'Earliest',
  conflict: 'Conflict',
  milestone: 'Milestone',
  start: 'Start',
  duration: 'Duration',
  earlier: 'Move one day earlier',
  later: 'Move one day later',
  shorter: 'Shorten by one day',
  longer: 'Extend by one day',
  detail: (label: string, detail: string) => `${label} ${detail}`,
};

export type GanttChartProps = Omit<ControlProps<'section'>, 'children'> & {
  label: string;
  start: string;
  end: string;
  items: readonly GanttChartItem[];
  onItemChange: (item: GanttChartItem) => void;
  onReschedule?: (items: GanttChartItem[]) => void;
  locale?: string;
  labels?: Partial<typeof ganttChartTexts>;
};

function timeline(start: string, end: string, locale: string) {
  const count = (Date.parse(end) - Date.parse(start)) / day + 1;
  if (!isCalendarDate(start) || !isCalendarDate(end) || count < 1 || count > 31) {
    throw new RangeError('Choose a window of 1 to 31 calendar days in YYYY-MM-DD format.');
  }
  const dates = Array.from({ length: count }, (_, i) => new Date(Date.parse(start) + i * day));
  const options = { day: 'numeric', month: 'short', timeZone: 'UTC' } as const;
  const date = new Intl.DateTimeFormat(locale, options);
  const heading = new Intl.DateTimeFormat(locale, { ...options, year: 'numeric' });
  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' });
  const number = new Intl.DateTimeFormat(locale, { day: 'numeric', timeZone: 'UTC' });
  const length = new Intl.NumberFormat(locale, { style: 'unit', unit: 'day', unitDisplay: 'long' });
  return {
    dates,
    count,
    range(start: number, duration: number) {
      const last = start + Math.max(0, duration - 1) * day;
      const sameYear = new Date(last).getUTCFullYear() === dates[0].getUTCFullYear();
      return (sameYear ? date : heading).formatRange(start, last);
    },
    weekday,
    number,
    length,
    list: new Intl.ListFormat(locale),
    title: heading.formatRange(dates[0], dates[count - 1]),
  };
}

type RowProps = Pick<GanttChartProps, 'onItemChange'> & {
  item: GanttChartItem;
  scale: ReturnType<typeof timeline>;
  labels: typeof ganttChartTexts;
};

function position(item: GanttChartItem, scale: RowProps['scale']) {
  const offset = (Date.parse(item.start) - scale.dates[0].getTime()) / day;
  const width = Math.max(1, item.duration);
  if (
    !isCalendarDate(item.start) ||
    !Number.isInteger(item.duration) ||
    item.duration < 0 ||
    offset < 0 ||
    offset + width > scale.count
  ) {
    throw new RangeError('Expected a whole, non-negative duration and dates inside the chart.');
  }
  return { offset, width, room: scale.count - offset - width };
}

function adjust(item: GanttChartItem, scale: RowProps['scale'], resize: boolean, delta: number) {
  const { offset, room } = position(item, scale);
  const min = resize ? 1 - item.duration : -offset;
  const change = Math.min(room, Math.max(min, delta));
  if (!change) return item;
  if (resize) return { ...item, duration: item.duration + change };
  return { ...item, start: scale.dates[offset + change].toISOString().slice(0, 10) };
}

function Adjustments({ item, scale, labels, onItemChange }: RowProps) {
  function action(resize: boolean, delta: number, label: string, path: string) {
    const next = adjust(item, scale, resize, delta);
    return (
      <Button aria-label={label} aria-disabled={next === item} onClick={() => onItemChange(next)}>
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          stroke="currentColor"
          fill="none"
          strokeWidth="1.5"
        >
          <path d={path} />
        </svg>
      </Button>
    );
  }
  return (
    <div role="group" aria-label={item.title}>
      <span>
        {action(false, -1, labels.earlier, 'M10 3 5 8l5 5')}
        {labels.start}
        {action(false, 1, labels.later, 'M6 3l5 5-5 5')}
      </span>
      {item.duration > 0 && (
        <span>
          {action(true, -1, labels.shorter, 'M2 8h12')}
          {labels.duration}
          {action(true, 1, labels.longer, 'M2 8h12M8 2v12')}
        </span>
      )}
    </div>
  );
}

type Drag = { id: number; x: number; step: number; resize: boolean };

type Preview = (item?: GanttChartItem) => void;

function useBarDrag({ item, scale, onItemChange }: RowProps, setPreview: Preview) {
  const drag = useRef<Drag | null>(null);
  const moved = useRef(false);
  const lastDelta = useRef(0);

  function begin(event: PointerEvent<HTMLSpanElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    const bar = event.currentTarget;
    const track = bar.parentElement!;
    const sign = getComputedStyle(bar).direction === 'rtl' ? -1 : 1;
    const step = (sign * track.getBoundingClientRect().width) / scale.count;
    if (!step) return;
    lastDelta.current = 0;
    bar.setPointerCapture(event.pointerId);
    drag.current = { id: event.pointerId, x: event.clientX, step, resize: event.target !== bar };
  }

  function update(event: PointerEvent<HTMLSpanElement>) {
    const current = drag.current;
    if (current?.id !== event.pointerId) return;
    const delta = Math.round((event.clientX - current.x) / current.step);
    if (event.type === 'pointermove' && delta === lastDelta.current) return;
    lastDelta.current = delta;
    if (delta) moved.current = true;
    const next = adjust(item, scale, current.resize, delta);
    if (event.type === 'pointermove') setPreview(next);
    else {
      cancel();
      if (next !== item) onItemChange(next);
    }
  }

  function cancel() {
    drag.current = null;
    setPreview(undefined);
  }
  return { moved, begin, update, cancel };
}

type TaskProps = RowProps & {
  task: Task;
  setPreview: Preview;
  summaryRef?: React.Ref<HTMLElement>;
};

function TaskLabel({ task, labels, scale }: TaskProps) {
  const { item, predecessors, earliest, conflict } = task;
  const range = scale.range(Date.parse(item.start), item.duration);
  const duration = item.duration ? scale.length.format(item.duration) : labels.milestone;
  return (
    <span aria-live="polite" aria-atomic="true">
      <strong>{item.title}</strong>
      <span>
        {range} · {duration}
      </span>
      {earliest !== undefined && (
        <>
          <span>{labels.detail(labels.after, scale.list.format(predecessors))}</span>
          <span data-conflict={conflict || undefined}>
            {conflict && (
              <>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <path d="M8 1.5 15 14H1ZM8 6v4m0 1v1.5" />
                </svg>
                {labels.conflict} ·{' '}
              </>
            )}
            {labels.detail(labels.earliest, scale.range(earliest, 0))}
          </span>
        </>
      )}
    </span>
  );
}

function Row(props: TaskProps) {
  const { item, successors } = props.task;
  const drag = useBarDrag(props, props.setPreview);
  const { offset, width } = position(item, props.scale);
  return (
    <details>
      <summary
        ref={props.summaryRef}
        onPointerDown={() => {
          drag.moved.current = false;
        }}
        onClick={(event) => {
          if (event.detail && drag.moved.current) event.preventDefault();
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') drag.cancel();
        }}
      >
        <TaskLabel {...props} />
        <span aria-hidden="true">
          <span
            style={{ gridColumn: `${offset + 1} / span ${width}` }}
            data-milestone={item.duration === 0 || undefined}
            onPointerDown={drag.begin}
            onPointerMove={drag.update}
            onPointerUp={drag.update}
            onLostPointerCapture={drag.cancel}
          >
            {item.duration > 0 && <span />}
          </span>
        </span>
      </summary>
      <Adjustments {...props} />
      {successors.length > 0 && (
        <p>{props.labels.detail(props.labels.next, props.scale.list.format(successors))}</p>
      )}
    </details>
  );
}

function Axis({ scale }: Pick<RowProps, 'scale'>) {
  return (
    <div>
      <strong>{scale.title}</strong>
      <span aria-hidden="true">
        {scale.dates.map((date) => (
          <span key={date.getTime()}>
            <small>{scale.weekday.format(date)}</small>
            <b>{scale.number.format(date)}</b>
          </span>
        ))}
      </span>
    </div>
  );
}

export const GanttChart = forwardRef<HTMLElement, GanttChartProps>(function GanttChart(
  { label, items, start, end, onItemChange, onReschedule, locale: ownLocale, labels, ...props },
  ref,
) {
  const locale = useLocale(ownLocale) ?? 'en-GB';
  const firstConflict = useRef<HTMLElement>(null);
  const [preview, setPreview] = useState<GanttChartItem>();
  const tasks = dependencies(items.map((item) => (preview?.id === item.id ? preview : item)));
  const first = tasks.find((task) => task.conflict);
  const scale = timeline(start, end, locale);
  const rowProps = {
    scale,
    labels: useTexts('GanttChart', ganttChartTexts, labels),
    onItemChange,
    setPreview,
  };
  return (
    <section
      {...props}
      ref={ref}
      aria-label={label}
      className={classes('s2g-gantt-chart', props.className)}
      style={{ ...props.style, '--s2g-gantt-days': scale.count } as CSSProperties}
    >
      <Axis scale={scale} />
      {tasks.map((task, index) => (
        <Row
          key={task.item.id}
          item={items[index]}
          task={task}
          summaryRef={task === first ? firstConflict : undefined}
          {...rowProps}
        />
      ))}
      {onReschedule && (
        <GanttProposal
          tasks={tasks}
          end={Date.parse(end)}
          dragging={!!preview}
          range={scale.range}
          labels={rowProps.labels}
          apply={(next) => {
            firstConflict.current?.focus();
            onReschedule(next);
          }}
        />
      )}
    </section>
  );
});
