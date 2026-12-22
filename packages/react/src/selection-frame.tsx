'use client';

import { forwardRef, useRef, useState, type PointerEvent } from 'react';
import { classes, type ControlProps } from './control.js';
import { TextField } from './text-field.js';
import { useTexts } from './language.js';

export const selectionSizeTexts = {
  group: 'Linked dimensions',
  groupWithRotation: 'Size and rotation',
  width: 'Width (px)',
  height: 'Height (px)',
  angle: 'Angle (°)',
};

export type SelectionBox = { x: number; y: number; width: number; height: number; angle?: number };

type ResizeProps = {
  bounds: SelectionBox;
  disabled?: boolean;
  minWidth?: number;
  maxWidth?: number;
  onChange: (bounds: SelectionBox) => void;
};

export type SelectionFrameProps = ResizeProps &
  Omit<ControlProps<'div'>, 'onChange' | 'children'> & {
    rotationSide?: 'top' | 'bottom';
    onPreview: (bounds: SelectionBox | null) => void;
  };

const corners = ['nw', 'ne', 'se', 'sw'] as const;
type Corner = (typeof corners)[number];

type Handle = Corner | 'rotate';

function rotate(x: number, y: number, angle: number) {
  const rad = (angle * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return { x: cos * x - sin * y, y: sin * x + cos * y };
}

function cornerCursor(handle: Handle, angle?: number) {
  if (handle === 'rotate' || !angle) return;
  const diagonal = handle === 'nw' || handle === 'se' ? 45 : -45;
  return ['ew-resize', 'nwse-resize', 'ns-resize', 'nesw-resize'][
    Math.round((angle + diagonal + 720) / 45) % 4
  ];
}

function resize(box: SelectionBox, width: number, corner: Corner): SelectionBox {
  const height = box.height * (width / box.width);
  const dx = (width - box.width) / 2;
  const dy = (height - box.height) / 2;
  const shift = rotate(
    corner.endsWith('w') ? -dx : dx,
    corner.startsWith('n') ? -dy : dy,
    box.angle ?? 0,
  );
  return { ...box, x: box.x + shift.x - dx, y: box.y + shift.y - dy, width, height };
}

function turn(box: SelectionBox, angle: number) {
  const next = angle % 360;
  return Math.abs((next - (box.angle ?? 0)) % 360) < 1e-8 ? null : { ...box, angle: next };
}

function begin(event: PointerEvent<HTMLElement>, handle: Handle, box: SelectionBox) {
  const rect = event.currentTarget.parentElement!.getBoundingClientRect();
  const { clientX, clientY, pointerId } = event;
  const angle = box.angle ?? 0;
  if (handle === 'rotate') {
    const heading = (x: number, y: number) =>
      Math.atan2(y - rect.top - rect.height / 2, x - rect.left - rect.width / 2);
    const start = heading(clientX, clientY);
    return {
      pointerId,
      project(next: PointerEvent) {
        const delta = heading(next.clientX, next.clientY) - start;
        const degrees = (delta * 180) / Math.PI;
        return turn(box, angle + ((degrees + 540) % 360) - 180);
      },
    };
  }
  const diagonal = rotate(
    (handle.endsWith('w') ? -1 : 1) * box.width,
    (handle.startsWith('n') ? -1 : 1) * box.height,
    angle,
  );
  const { x, y } = rotate(1, 0, angle);
  const zoom = rect.width / (Math.abs(x) * box.width + Math.abs(y) * box.height);
  return {
    pointerId,
    project(next: PointerEvent, min: number, max: number) {
      // Project the pointer displacement onto the rotated diagonal in screen space.
      const distance =
        (next.clientX - clientX) * diagonal.x + (next.clientY - clientY) * diagonal.y;
      const factor = 1 + distance / (zoom * (box.width ** 2 + box.height ** 2));
      const width = Math.min(max, Math.max(min, box.width * factor));
      return width === box.width ? null : resize(box, width, handle);
    },
  };
}

export const SelectionFrame = forwardRef<HTMLDivElement, SelectionFrameProps>(
  function SelectionFrame(
    {
      bounds,
      disabled,
      minWidth = 1,
      maxWidth = Infinity,
      onChange,
      onPreview,
      rotationSide = 'top',
      className,
      style,
      ...props
    },
    ref,
  ) {
    const handles: readonly Handle[] =
      bounds.angle === undefined ? corners : [...corners, 'rotate'];
    const drag = useRef<ReturnType<typeof begin> | null>(null);

    function cancel() {
      if (!drag.current) return;
      drag.current = null;
      onPreview(null);
    }

    return (
      <div
        {...props}
        ref={ref}
        className={classes('s2g-selection-frame', className)}
        style={{
          ...style,
          left: bounds.x,
          top: bounds.y,
          width: bounds.width,
          height: bounds.height,
          rotate: bounds.angle === undefined ? style?.rotate : `${bounds.angle}deg`,
        }}
      >
        {!disabled &&
          handles.map((handle) => (
            <span
              key={handle}
              style={{ cursor: cornerCursor(handle, bounds.angle) }}
              data-corner={handle === 'rotate' ? undefined : handle}
              data-rotate={handle === 'rotate' ? rotationSide : undefined}
              tabIndex={-1}
              onPointerDown={(event) => {
                event.stopPropagation();
                if (drag.current || !event.isPrimary || event.button !== 0) return;
                const node = event.currentTarget;
                node.focus({ preventScroll: true });
                node.setPointerCapture(event.pointerId);
                drag.current = begin(event, handle, bounds);
              }}
              onPointerMove={(event) => {
                if (drag.current?.pointerId !== event.pointerId) return;
                onPreview(drag.current.project(event, minWidth, maxWidth));
              }}
              onPointerUp={(event) => {
                if (drag.current?.pointerId !== event.pointerId) return;
                const next = drag.current.project(event, minWidth, maxWidth);
                cancel();
                if (next) onChange(next);
              }}
              onLostPointerCapture={cancel}
              onPointerCancel={cancel}
              onBlur={cancel}
              onKeyDown={(event) => {
                if (!drag.current) return;
                event.stopPropagation();
                if (event.key === 'Escape') cancel();
              }}
            >
              {handle === 'rotate' && (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M19 11a7 7 0 1 0-2 6M19 5v6h-6" />
                </svg>
              )}
            </span>
          ))}
      </div>
    );
  },
);

export type SelectionSizeProps = ResizeProps & {
  labels?: Partial<Record<'width' | 'height' | 'angle' | 'group', string>>;
};

export function SelectionSize({
  bounds,
  disabled,
  minWidth = 1,
  maxWidth = Infinity,
  onChange,
  labels,
}: SelectionSizeProps) {
  const texts = useTexts('SelectionSize', selectionSizeTexts, labels);
  const [draft, setDraft] = useState<{ side: string; value: string }>();
  const fields: ('width' | 'height' | 'angle')[] = ['width', 'height'];
  if (bounds.angle !== undefined) fields.push('angle');
  return (
    <div
      className="s2g-selection-size"
      role="group"
      data-rotation={bounds.angle !== undefined || undefined}
      aria-label={
        labels?.group ?? (bounds.angle === undefined ? texts.group : texts.groupWithRotation)
      }
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M10 7H7a5 5 0 0 0 0 10h3m4 0h3a5 5 0 0 0 0-10h-3M7 12h10" />
      </svg>
      {fields.map((side) => {
        const dimension = bounds[side] ?? 0;
        const ratio = dimension / bounds.width;
        const value = Number(dimension.toFixed(2));
        function commit(input: HTMLInputElement) {
          if (input.validity.valid && input.valueAsNumber !== value) {
            const next =
              side === 'angle'
                ? turn(bounds, input.valueAsNumber)
                : resize(bounds, input.valueAsNumber / ratio, 'se');
            if (next) onChange(next);
          }
          setDraft(undefined);
        }
        return (
          <label key={side}>
            {texts[side]}
            <TextField
              type="number"
              required
              step="any"
              min={side === 'angle' ? undefined : minWidth * ratio}
              max={side === 'angle' || maxWidth === Infinity ? undefined : maxWidth * ratio}
              disabled={disabled}
              value={draft?.side === side ? draft.value : value}
              onChange={(event) => setDraft({ side, value: event.currentTarget.value })}
              onBlur={(event) => {
                if (draft?.side === side) commit(event.currentTarget);
              }}
              onKeyDown={(event) => {
                if (event.key === 'Escape') setDraft(undefined);
                if (event.key === 'Enter') {
                  event.preventDefault();
                  if (event.currentTarget.reportValidity()) commit(event.currentTarget);
                }
              }}
            />
          </label>
        );
      })}
    </div>
  );
}
