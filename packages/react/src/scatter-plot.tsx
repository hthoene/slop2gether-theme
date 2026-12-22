'use client';

import { forwardRef, useId, useState, type PointerEvent } from 'react';
import { classes, type ControlProps } from './control.js';
import { useTexts } from './language.js';

export const scatterPlotTexts = {
  missingLabel: 'No data',
};

export type ScatterPlotItem = { label: string; x: number | null; y: number | null };

export type ScatterPlotAxis = {
  label: string;
  unit?: string;
  min?: number;
  max?: number;
  format?: (value: number) => string;
  formatTick?: (value: number) => string;
};

export type ScatterPlotProps = Omit<ControlProps<'figure'>, 'children'> & {
  label: string;
  itemHeading: string;
  items: readonly ScatterPlotItem[];
  xAxis: ScatterPlotAxis;
  yAxis: ScatterPlotAxis;
  missingLabel?: string;
};

type Mark = { x: number; y: number; numbers: number[] };

function isFinite(value: number | null | undefined): value is number {
  return Number.isFinite(value);
}

function axisScale(values: readonly number[], { min, max }: ScatterPlotAxis) {
  const all = [...values, min, max].filter(isFinite);
  const lower = all.reduce((a, b) => Math.min(a, b));
  const upper = all.reduce((a, b) => Math.max(a, b));
  const rough = (upper - lower || Math.abs(upper) || 1) / 5;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step = magnitude * ([1, 2, 2.5, 5].find((size) => size * magnitude >= rough) ?? 10);
  const first = Math.floor(lower / step) - (lower === upper ? 1 : 0);
  const last = Math.ceil(upper / step) + (lower === upper ? 1 : 0);
  const start = first * step;
  const range = (last - first) * step;

  return {
    ticks: Array.from({ length: last - first + 1 }, (_, index) =>
      Number(((first + index) * step).toPrecision(12)),
    ),
    at: (value: number) => `${((value - start) / range) * 100}%`,
  };
}

function marksFor(items: readonly ScatterPlotItem[]) {
  const marks = new Map<string, Mark>();
  items.forEach(({ x, y }, index) => {
    if (!isFinite(x) || !isFinite(y)) return;
    const key = `${x},${y}`;
    const mark = marks.get(key);
    if (mark) mark.numbers.push(index + 1);
    else marks.set(key, { x, y, numbers: [index + 1] });
  });
  return [...marks.values()];
}

function axisTitle({ label, unit }: ScatterPlotAxis) {
  return unit ? `${label} (${unit})` : label;
}

function tickText({ format = String, formatTick = format }: ScatterPlotAxis, value: number) {
  return formatTick(value);
}

function Guides({ x, y }: Record<'x' | 'y', ReturnType<typeof axisScale>>) {
  return (
    <>
      {y.ticks.map((tick) => (
        <span key={tick} data-guide="y" style={{ insetBlockEnd: y.at(tick) }} />
      ))}
      {x.ticks.map((tick) => (
        <span key={tick} data-guide="x" style={{ insetInlineStart: x.at(tick) }} />
      ))}
    </>
  );
}

type ActiveItem = { active?: number; onActivate: (number: number) => void };
type ChartProps = Pick<ScatterPlotProps, 'xAxis' | 'yAxis'> & ActiveItem & { marks: Mark[] };

function Chart({ marks, xAxis, yAxis, active, onActivate }: ChartProps) {
  const x = axisScale(
    marks.map((mark) => mark.x),
    xAxis,
  );
  const y = axisScale(
    marks.map((mark) => mark.y),
    yAxis,
  );

  return (
    <div className="s2g-scatter-plot-chart" aria-hidden="true">
      <bdi>{axisTitle(yAxis)}</bdi>
      <div data-axis="y">
        {y.ticks.map((tick) => (
          <bdi key={tick} style={{ insetBlockEnd: y.at(tick) }}>
            {tickText(yAxis, tick)}
          </bdi>
        ))}
      </div>
      <div data-plot="">
        <Guides x={x} y={y} />
        {marks.map((mark) => (
          <span
            key={mark.numbers[0]}
            data-point=""
            data-active={mark.numbers.some((number) => number === active) || undefined}
            style={{ insetInlineStart: x.at(mark.x), insetBlockEnd: y.at(mark.y) }}
          >
            <span
              className="s2g-scatter-plot-number"
              onPointerEnter={() => onActivate(mark.numbers[0])}
            >
              {mark.numbers.join(', ')}
            </span>
          </span>
        ))}
      </div>
      <div data-axis="x">
        {x.ticks.map((tick) => (
          <span key={tick} style={{ insetInlineStart: x.at(tick) }}>
            <bdi>{tickText(xAxis, tick)}</bdi>
          </span>
        ))}
      </div>
      <bdi>{axisTitle(xAxis)}</bdi>
    </div>
  );
}

function reading(
  value: number | null,
  { format = String, unit }: ScatterPlotAxis,
  missingLabel: string,
) {
  if (!isFinite(value)) return missingLabel;
  return unit ? `${format(value)}\u00a0${unit}` : format(value);
}

type ValuesProps = Pick<ScatterPlotProps, 'itemHeading' | 'items' | 'xAxis' | 'yAxis'> &
  ActiveItem & { labelledBy: string; missingLabel: string; activeNumbers?: number[] };

function Values(props: ValuesProps) {
  const { itemHeading, items, xAxis, yAxis, labelledBy, missingLabel, activeNumbers } = props;

  return (
    <div className="s2g-table-scroll" role="region" aria-labelledby={labelledBy} tabIndex={0}>
      <table className="s2g-data-table" data-compact="" aria-labelledby={labelledBy}>
        <thead>
          <tr>
            <th scope="col">{itemHeading}</th>
            <th scope="col" data-numeric="">
              {xAxis.label}
            </th>
            <th scope="col" data-numeric="">
              {yAxis.label}
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map(({ label, x, y }, index) => (
            <tr
              key={index}
              data-active={activeNumbers?.includes(index + 1) || undefined}
              onPointerEnter={() => props.onActivate(index + 1)}
            >
              <th scope="row">
                <span>
                  <span
                    className="s2g-scatter-plot-number"
                    data-unplotted={!isFinite(x) || !isFinite(y) || undefined}
                  >
                    {index + 1}
                  </span>{' '}
                  <bdi>{label}</bdi>
                </span>
              </th>
              <td data-numeric="">
                <bdi>{reading(x, xAxis, missingLabel)}</bdi>
              </td>
              <td data-numeric="">
                <bdi>{reading(y, yAxis, missingLabel)}</bdi>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const ScatterPlot = forwardRef<HTMLElement, ScatterPlotProps>(function ScatterPlot(
  { label, itemHeading, items, xAxis, yAxis, missingLabel, className, onPointerLeave, ...props },
  ref,
) {
  const texts = useTexts('ScatterPlot', scatterPlotTexts, { missingLabel });
  const labelId = useId();
  const [active, setActive] = useState<number>();
  if (!items.length) return null;

  const marks = marksFor(items);
  const activeNumbers = marks.find(({ numbers }) => numbers.some((n) => n === active))?.numbers;
  const shared = { xAxis, yAxis, active, onActivate: setActive };

  function leave(event: PointerEvent<HTMLElement>) {
    onPointerLeave?.(event);
    // Touch leaves as soon as the finger lifts. Keep the match visible until the next tap.
    if (event.pointerType === 'mouse') setActive(undefined);
  }

  return (
    <figure
      {...props}
      className={classes('s2g-scatter-plot', className)}
      onPointerLeave={leave}
      ref={ref}
    >
      <figcaption id={labelId}>{label}</figcaption>
      {marks.length > 0 && <Chart {...shared} marks={marks} />}
      <Values
        {...shared}
        itemHeading={itemHeading}
        items={items}
        labelledBy={labelId}
        missingLabel={texts.missingLabel}
        activeNumbers={activeNumbers}
      />
    </figure>
  );
});
