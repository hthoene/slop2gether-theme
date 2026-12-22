'use client';

import { forwardRef, useState } from 'react';
import { AffixField } from './affix-field.js';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { useTexts } from './language.js';
import type { PathPosition, VectorPath } from './path-data.js';
import {
  insertPoint,
  locate,
  makeCorner,
  makeSmooth,
  moveHandle,
  movePoints,
  pathPoints,
  removePoints,
  toggleClosed,
} from './path-geometry.js';
import { openContour, stepBack, type PathChange } from './path-gestures.js';

export const pathPointControlsTexts = {
  label: 'Point properties',
  previous: 'Previous point',
  next: 'Next point',
  point: (index: number, total: number) => `Point ${index} of ${total}`,
  selected: (count: number) => `${count} points selected`,
  total: (count: number) => (count === 1 ? '1 point' : `${count} points`),
  x: 'X',
  y: 'Y',
  handleBeforeX: 'Handle before X',
  handleBeforeY: 'Handle before Y',
  handleAfterX: 'Handle after X',
  handleAfterY: 'Handle after Y',
  mixed: 'Mixed',
  corner: 'Corner',
  smooth: 'Smooth',
  add: 'Add after',
  remove: 'Delete',
  open: 'Open here',
  close: 'Close path',
  stepBack: 'Undo point',
  finish: 'Finish path',
};

export type PathPointControlsProps = Omit<ControlProps<'div'>, 'children' | 'onChange'> & {
  path: VectorPath;
  onChange: (path: VectorPath, change: PathChange) => void;
  selection: readonly number[];
  onSelectionChange: (selection: readonly number[]) => void;
  mode?: 'edit' | 'pen';
  onFinish?: (path: VectorPath) => void;
  /** Unit shown in the coordinate fields, such as mm. */
  unit?: string;
  disabled?: boolean;
  labels?: Partial<typeof pathPointControlsTexts>;
};

type CoordinateProps = {
  label: string;
  values: readonly number[];
  mixed: string;
  unit?: string;
  disabled?: boolean;
  onCommit: (value: number) => void;
};

function Coordinate({ label, values, mixed, unit, disabled, onCommit }: CoordinateProps) {
  const [draft, setDraft] = useState<string>();
  const rounded = values.map((value) => Number(value.toFixed(2)) + 0);
  const same = rounded.every((value) => value === rounded[0]);
  const value = same ? (rounded[0] ?? '') : '';
  function commit(input: HTMLInputElement) {
    if (input.validity.valid && input.value && input.valueAsNumber !== value) {
      onCommit(input.valueAsNumber);
    }
    setDraft(undefined);
  }
  return (
    <label>
      {label}
      <AffixField
        type="number"
        step="any"
        suffixText={unit}
        disabled={disabled}
        placeholder={same ? undefined : mixed}
        value={draft ?? value}
        onChange={(event) => setDraft(event.currentTarget.value)}
        onBlur={(event) => {
          if (draft !== undefined) commit(event.currentTarget);
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && draft !== undefined) {
            event.stopPropagation();
            setDraft(undefined);
          }
          if (event.key === 'Enter') {
            event.preventDefault();
            commit(event.currentTarget);
          }
        }}
      />
    </label>
  );
}

function Arrow({ next }: { next?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d={next ? 'M6 3l5 5-5 5' : 'M10 3 5 8l5 5'} strokeLinecap="round" />
    </svg>
  );
}

export const PathPointControls = forwardRef<HTMLDivElement, PathPointControlsProps>(
  function PathPointControls(
    {
      path,
      onChange,
      selection: selected,
      onSelectionChange,
      mode = 'edit',
      onFinish,
      unit,
      disabled,
      labels,
      className,
      ...props
    },
    ref,
  ) {
    const texts = useTexts('PathPointControls', pathPointControlsTexts, labels);
    const points = pathPoints(path);
    const selection = selected.filter((index) => index < points.length);
    const [index] = selection;
    const chosen = selection.map((item) => points[item]);
    const single = selection.length === 1 ? points[index] : undefined;
    const contour = selection.length ? path[locate(path, index)!.contour] : undefined;
    const none = disabled || !selection.length;
    const pen = mode === 'pen';
    const drawn = openContour(path)?.points.length ?? 0;

    function step(by: number) {
      const from = index ?? (by > 0 ? -1 : 0);
      onSelectionChange([(from + by + points.length) % points.length]);
    }
    function align(axis: 'x' | 'y', value: number) {
      let next = path;
      for (const item of selection) {
        const by = value - points[item][axis];
        next = movePoints(next, [item], axis === 'x' ? by : 0, axis === 'y' ? by : 0);
      }
      onChange(next, 'move');
    }
    function remove() {
      const next = removePoints(path, selection);
      const left = pathPoints(next).length;
      onChange(next, 'remove');
      onSelectionChange(left ? [Math.max(0, Math.min(Math.min(...selection) - 1, left - 1))] : []);
    }
    function close() {
      const at = pen ? points.length - 1 : index;
      const { contour: target, start } = locate(path, at)!;
      const next = toggleClosed(path, at);
      onChange(next, path[target].closed ? 'open' : 'close');
      onSelectionChange([path[target].closed ? start : at]);
      if (pen) onFinish?.(next);
    }
    const shared = { mixed: texts.mixed, unit, disabled: none };
    const handleField = (side: 'in' | 'out', axis: 'x' | 'y', at: PathPosition, label: string) => (
      <Coordinate
        {...shared}
        key={side + axis + index}
        label={label}
        values={[at[axis]]}
        onCommit={(value) =>
          onChange(moveHandle(path, index, side, { ...at, [axis]: value }), 'handle')
        }
      />
    );

    return (
      <div
        role="group"
        aria-label={texts.label}
        {...props}
        ref={ref}
        className={classes('s2g-path-points', className)}
      >
        <div data-row="step">
          <Button
            aria-label={texts.previous}
            aria-disabled={disabled || !points.length}
            onClick={() => points.length && step(-1)}
          >
            <Arrow />
          </Button>
          <output>
            {selection.length > 1
              ? texts.selected(selection.length)
              : single
                ? texts.point(index + 1, points.length)
                : texts.total(points.length)}
          </output>
          <Button
            aria-label={texts.next}
            aria-disabled={disabled || !points.length}
            onClick={() => points.length && step(1)}
          >
            <Arrow next />
          </Button>
        </div>
        <div data-row="position">
          {(['x', 'y'] as const).map((axis) => (
            <Coordinate
              {...shared}
              key={axis + selection.join()}
              label={texts[axis]}
              values={chosen.map((point) => point[axis])}
              onCommit={(value) => align(axis, value)}
            />
          ))}
        </div>
        {single?.in && (
          <div data-row="position">
            {handleField('in', 'x', single.in, texts.handleBeforeX)}
            {handleField('in', 'y', single.in, texts.handleBeforeY)}
          </div>
        )}
        {single?.out && (
          <div data-row="position">
            {handleField('out', 'x', single.out, texts.handleAfterX)}
            {handleField('out', 'y', single.out, texts.handleAfterY)}
          </div>
        )}
        <div>
          <Button
            aria-pressed={chosen.length > 0 && chosen.every((point) => !point.smooth)}
            disabled={none}
            onClick={() => onChange(makeCorner(path, selection), 'corner')}
          >
            {texts.corner}
          </Button>
          <Button
            aria-pressed={chosen.length > 0 && chosen.every((point) => point.smooth)}
            disabled={none}
            onClick={() => onChange(makeSmooth(path, selection), 'smooth')}
          >
            {texts.smooth}
          </Button>
        </div>
        {pen ? (
          <div>
            <Button
              disabled={disabled || !drawn}
              onClick={() => {
                const next = stepBack(path);
                const left = pathPoints(next).length;
                onChange(next, 'remove');
                onSelectionChange(left ? [left - 1] : []);
              }}
            >
              {texts.stepBack}
            </Button>
            <Button disabled={disabled || drawn < 3} onClick={close}>
              {texts.close}
            </Button>
            <Button disabled={disabled || drawn < 2} onClick={() => onFinish?.(path)}>
              {texts.finish}
            </Button>
          </div>
        ) : (
          <div>
            <Button
              disabled={none || !single}
              onClick={() => {
                const next = insertPoint(path, index);
                if (next === path) return;
                onChange(next, 'insert');
                onSelectionChange([index + 1]);
              }}
            >
              {texts.add}
            </Button>
            <Button disabled={none} onClick={remove}>
              {texts.remove}
            </Button>
            <Button disabled={none || !single} onClick={close}>
              {(contour ?? path[0])?.closed ? texts.open : texts.close}
            </Button>
          </div>
        )}
      </div>
    );
  },
);
