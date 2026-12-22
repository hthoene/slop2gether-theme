'use client';

import { forwardRef, type PointerEvent, type ReactNode } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { IconButton } from './icon-button.js';
import { useNumbers, useTexts } from './language.js';

export const focalPointPickerTexts = {
  left: 'Move left',
  right: 'Move right',
  up: 'Move up',
  down: 'Move down',
  center: 'Center',
};

export type FocalPoint = { x: number; y: number };

const directions = {
  left: { x: -1, y: 0, angle: 180 },
  right: { x: 1, y: 0, angle: 0 },
  up: { x: 0, y: -1, angle: -90 },
  down: { x: 0, y: 1, angle: 90 },
};

type Direction = keyof typeof directions;

export type FocalPointPickerProps = Omit<ControlProps<'div'>, 'onChange' | 'role'> & {
  label: string;
  children: ReactNode;
  value: FocalPoint;
  onChange: (point: FocalPoint) => void;
  labels?: Partial<Record<Direction | 'center', string>>;
};

function percent(value: number) {
  return Math.min(100, Math.max(0, Math.round(value)));
}

export const FocalPointPicker = forwardRef<HTMLDivElement, FocalPointPickerProps>(
  function FocalPointPicker(
    { label, labels: customLabels, value, onChange, children, className, ...props },
    ref,
  ) {
    const labels = useTexts('FocalPointPicker', focalPointPickerTexts, customLabels);
    const { percent: percentText } = useNumbers();
    const { x, y } = value;
    function place(nextX: number, nextY: number) {
      const point = { x: percent(nextX), y: percent(nextY) };
      if (point.x !== x || point.y !== y) onChange(point);
    }

    function locate(event: PointerEvent<HTMLDivElement>) {
      const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
      place(((event.clientX - left) / width) * 100, ((event.clientY - top) / height) * 100);
    }

    function arrow(name: Direction) {
      const step = directions[name];
      return (
        <IconButton
          label={labels[name]}
          aria-disabled={percent(x + step.x) === x && percent(y + step.y) === y}
          onClick={() => place(x + step.x, y + step.y)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path transform={'rotate(' + step.angle + ' 12 12)'} d="M4 12h16m-7-7 7 7-7 7" />
          </svg>
        </IconButton>
      );
    }

    return (
      <div
        {...props}
        ref={ref}
        role="group"
        aria-label={label}
        className={classes('s2g-focal-point-picker', className)}
      >
        <div
          data-image=""
          aria-hidden="true"
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0) return;
            event.preventDefault();
            event.currentTarget.setPointerCapture(event.pointerId);
            locate(event);
          }}
          onPointerMove={(event) => {
            if (event.isPrimary && event.currentTarget.hasPointerCapture(event.pointerId))
              locate(event);
          }}
        >
          {children}
          <i style={{ left: x + '%', top: y + '%' }} />
        </div>
        <div
          data-controls=""
          onKeyDown={(event) => {
            if (event.altKey || event.ctrlKey || event.metaKey) return;
            const name = event.key.replace(/^Arrow/, '').toLowerCase();
            if (!Object.hasOwn(directions, name)) return;
            event.preventDefault();
            const step = directions[name as Direction];
            place(x + step.x, y + step.y);
          }}
        >
          <div>
            <strong>{label}</strong>
            <Button aria-disabled={x === 50 && y === 50} onClick={() => place(50, 50)}>
              {labels.center}
            </Button>
          </div>
          <div dir="ltr">
            {arrow('left')}
            <output>X {percentText(x)}</output>
            {arrow('right')}
          </div>
          <div dir="ltr">
            {arrow('up')}
            <output>Y {percentText(y)}</output>
            {arrow('down')}
          </div>
        </div>
      </div>
    );
  },
);
