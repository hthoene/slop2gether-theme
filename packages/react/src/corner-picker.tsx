'use client';

import { forwardRef, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';
import { IconButton } from './icon-button.js';
import { useLocale, useTexts } from './language.js';

type Point = { x: number; y: number };
export type PageCorners = readonly [Point, Point, Point, Point];

const corners = ['topLeft', 'topRight', 'bottomRight', 'bottomLeft'] as const;
const directions = [
  { key: 'ArrowLeft', name: 'left', x: -1, y: 0, angle: 180 },
  { key: 'ArrowRight', name: 'right', x: 1, y: 0, angle: 0 },
  { key: 'ArrowUp', name: 'up', x: 0, y: -1, angle: -90 },
  { key: 'ArrowDown', name: 'down', x: 0, y: 1, angle: 90 },
] as const;

export const cornerPickerTexts = {
  topLeft: 'Top left',
  topRight: 'Top right',
  bottomRight: 'Bottom right',
  bottomLeft: 'Bottom left',
  left: 'Move left',
  right: 'Move right',
  up: 'Move up',
  down: 'Move down',
  invalid: 'Keep four separate corners in clockwise order.',
};

export type CornerPickerProps = Omit<ControlProps<'div'>, 'onChange' | 'role'> & {
  label: string;
  labels?: Partial<typeof cornerPickerTexts>;
  children: ReactNode;
  value: PageCorners;
  onChange: (corners: PageCorners) => void;
};

export function isValidPage(corners: PageCorners) {
  return (
    corners.length === 4 &&
    corners.every(({ x, y }, index) => {
      const b = corners[(index + 1) % 4];
      const c = corners[(index + 2) % 4];
      // Require a clockwise turn with space between adjacent handles.
      return (
        x >= 0 &&
        x <= 100 &&
        y >= 0 &&
        y <= 100 &&
        Math.hypot(b.x - x, b.y - y) >= 10 &&
        (b.x - x) * (c.y - y) - (b.y - y) * (c.x - x) >= 25
      );
    })
  );
}

function percent(n: number) {
  return Math.max(0, Math.min(100, Math.round(n * 10) / 10));
}

export const CornerPicker = forwardRef<HTMLDivElement, CornerPickerProps>(function CornerPicker(
  { label, labels, children, value, onChange, className, ...props },
  ref,
) {
  const names = useTexts('CornerPicker', cornerPickerTexts, labels);
  const position = new Intl.NumberFormat(useLocale() ?? 'en', {
    style: 'percent',
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const [active, setActive] = useState(0);
  const [blocked, setBlocked] = useState<PageCorners>();
  const drag = useRef<{ id: number; x: number; y: number; start: Point } | null>(null);
  const point = value[active];

  function move(index: number, x: number, y: number) {
    const next: [...PageCorners] = [...value];
    next[index] = { x: percent(x), y: percent(y) };
    const valid = isValidPage(next);
    setBlocked(valid ? undefined : value);
    if (valid && (next[index].x !== value[index].x || next[index].y !== value[index].y)) {
      onChange(next);
    }
  }

  function select(index: number) {
    setActive(index);
    setBlocked(undefined);
  }

  function handleKey(event: KeyboardEvent, index: number) {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    const step = directions.find(({ key }) => key === event.key);
    if (!step) return;
    event.preventDefault();
    const scale = event.shiftKey ? 1 : 0.1;
    move(index, value[index].x + step.x * scale, value[index].y + step.y * scale);
  }

  const path = value.map(({ x, y }) => x + ',' + y).join(' ');
  return (
    <div
      {...props}
      ref={ref}
      role="group"
      aria-label={label}
      className={classes('s2g-corner-picker', className)}
    >
      <div data-image="">
        {children}
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path fillRule="evenodd" d={'M0 0H100V100H0Z M' + path + 'Z'} />
          <polygon points={path} />
          <polygon points={path} />
        </svg>
        {corners.map((name, index) => {
          const { x, y } = value[index];
          return (
            <button
              type="button"
              key={name}
              style={{ left: x + '%', top: y + '%' }}
              aria-label={names[name]}
              aria-pressed={index === active}
              onFocus={() => select(index)}
              onClick={() => setActive(index)}
              onKeyDown={(event) => handleKey(event, index)}
              onPointerDown={(event) => {
                if (!event.isPrimary || event.button !== 0 || drag.current) return;
                select(index);
                event.currentTarget.setPointerCapture(event.pointerId);
                drag.current = {
                  id: event.pointerId,
                  x: event.clientX,
                  y: event.clientY,
                  start: value[index],
                };
              }}
              onPointerMove={(event) => {
                const origin = drag.current;
                if (!origin || origin.id !== event.pointerId) return;
                const frame = event.currentTarget.parentElement!.getBoundingClientRect();
                move(
                  index,
                  origin.start.x + (100 * (event.clientX - origin.x)) / frame.width,
                  origin.start.y + (100 * (event.clientY - origin.y)) / frame.height,
                );
              }}
              onLostPointerCapture={(event) => {
                if (drag.current?.id === event.pointerId) drag.current = null;
              }}
            />
          );
        })}
      </div>
      <div data-controls="" onKeyDown={(event) => handleKey(event, active)}>
        <output>
          {names[corners[active]]}
          <span dir="ltr">
            X {position.format(point.x / 100)} · Y {position.format(point.y / 100)}
          </span>
        </output>
        <div dir="ltr">
          {directions.map(({ name, x, y, angle }) => (
            <IconButton
              key={name}
              label={names[name]}
              aria-disabled={percent(point.x + x) === point.x && percent(point.y + y) === point.y}
              onClick={() => move(active, point.x + x, point.y + y)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path transform={'rotate(' + angle + ' 12 12)'} d="M4 12h16m-7-7 7 7-7 7" />
              </svg>
            </IconButton>
          ))}
        </div>
      </div>
      {(blocked === value || !isValidPage(value)) && <div role="alert">{names.invalid}</div>}
    </div>
  );
});
