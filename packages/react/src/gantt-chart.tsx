import { forwardRef, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { isCalendarDate } from '@slop2gether/theme/components/date-field.mjs';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';

export type GanttChartItem = {
  id: string;
  title: string;
  start: string;
  duration: number;
};

const defaultLabels = {
  milestone: 'Milestone',
  start: 'Start',
  duration: 'Duration',
  earlier: 'Move one day earlier',
  later: 'Move one day later',
  shorter: 'Shorten by one day',
  longer: 'Extend by one day',
};

export type GanttChartProps = Omit<ControlProps<'section'>, 'children'> & {
  label: string;
  start: string;
  end: string;
  items: readonly GanttChartItem[];
  onItemChange: (item: GanttChartItem) => void;
  locale?: string;
  labels?: Partial<typeof defaultLabels>;
};

const day = 86_400_000;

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
    date,
    weekday,
    number,
    length,
    title: heading.formatRange(dates[0], dates[count - 1]),
  };
}

type RowProps = Pick<GanttChartProps, 'onItemChange'> & {
  item: GanttChartItem;
  scale: ReturnType<typeof timeline>;
  labels: typeof defaultLabels;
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

function useBarDrag({ item, scale, onItemChange }: RowProps) {
  const drag = useRef<Drag | null>(null);
  const moved = useRef(false);
  const [preview, setPreview] = useState<GanttChartItem>();

  function begin(event: PointerEvent<HTMLSpanElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    const bar = event.currentTarget;
    const track = bar.parentElement!;
    const sign = getComputedStyle(bar).direction === 'rtl' ? -1 : 1;
    const step = (sign * track.getBoundingClientRect().width) / scale.count;
    if (!step) return;
    bar.setPointerCapture(event.pointerId);
    drag.current = { id: event.pointerId, x: event.clientX, step, resize: event.target !== bar };
  }

  function update(event: PointerEvent<HTMLSpanElement>) {
    const current = drag.current;
    if (current?.id !== event.pointerId) return;
    const delta = Math.round((event.clientX - current.x) / current.step);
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
  return { preview, moved, begin, update, cancel };
}

function Row(props: RowProps) {
  const { scale, labels } = props;
  const drag = useBarDrag(props);
  const item = drag.preview ?? props.item;
  const { offset, width } = position(item, scale);
  const range = scale.date.formatRange(scale.dates[offset], scale.dates[offset + width - 1]);
  const duration = item.duration ? scale.length.format(item.duration) : labels.milestone;
  return (
    <details>
      <summary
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
        <span>
          <strong>{item.title}</strong>
          <span aria-live="polite" aria-atomic="true">
            {range} · {duration}
          </span>
        </span>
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
    </details>
  );
}

export const GanttChart = forwardRef<HTMLElement, GanttChartProps>(function GanttChart(
  { label, items, start, end, onItemChange, locale = 'en-GB', labels, className, style, ...props },
  ref,
) {
  const scale = timeline(start, end, locale);
  const text = { ...defaultLabels, ...labels };
  return (
    <section
      {...props}
      ref={ref}
      aria-label={label}
      className={classes('s2g-gantt-chart', className)}
      style={{ ...style, '--s2g-gantt-days': scale.count } as CSSProperties}
    >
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
      {items.map((item) => (
        <Row key={item.id} item={item} scale={scale} labels={text} onItemChange={onItemChange} />
      ))}
    </section>
  );
});
