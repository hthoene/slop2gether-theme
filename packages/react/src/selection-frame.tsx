import { forwardRef, useRef, useState, type PointerEvent } from 'react';
import { classes, type ControlProps } from './control.js';
import { TextField } from './text-field.js';

export type SelectionBox = { x: number; y: number; width: number; height: number };

type ResizeProps = {
  bounds: SelectionBox;
  disabled?: boolean;
  minWidth?: number;
  maxWidth?: number;
  onChange: (bounds: SelectionBox) => void;
};

export type SelectionFrameProps = ResizeProps &
  Omit<ControlProps<'div'>, 'onChange' | 'children'> & {
    onPreview: (bounds: SelectionBox | null) => void;
  };

const corners = ['nw', 'ne', 'se', 'sw'] as const;
type Corner = (typeof corners)[number];

function resize(box: SelectionBox, width: number, corner: Corner): SelectionBox {
  const height = box.height * (width / box.width);
  return {
    x: corner.endsWith('w') ? box.x + box.width - width : box.x,
    y: corner.startsWith('n') ? box.y + box.height - height : box.y,
    width,
    height,
  };
}

function begin(event: PointerEvent, corner: Corner, box: SelectionBox, zoom: number) {
  const dx = (corner.endsWith('w') ? -1 : 1) * box.width;
  const dy = (corner.startsWith('n') ? -1 : 1) * box.height;
  const { clientX, clientY, pointerId } = event;
  return {
    pointerId,
    project(next: PointerEvent, min: number, max: number) {
      // Project the pointer displacement onto the original diagonal in screen space.
      const distance = (next.clientX - clientX) * dx + (next.clientY - clientY) * dy;
      const factor = 1 + distance / (zoom * (dx * dx + dy * dy));
      const width = Math.min(max, Math.max(min, box.width * factor));
      return width === box.width ? null : resize(box, width, corner);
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
      className,
      style,
      ...props
    },
    ref,
  ) {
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
        }}
      >
        {!disabled &&
          corners.map((corner) => (
            <span
              key={corner}
              data-corner={corner}
              tabIndex={-1}
              onPointerDown={(event) => {
                event.stopPropagation();
                if (drag.current || !event.isPrimary || event.button !== 0) return;
                const node = event.currentTarget;
                node.focus({ preventScroll: true });
                node.setPointerCapture(event.pointerId);
                const zoom = node.parentElement!.getBoundingClientRect().width / bounds.width;
                drag.current = begin(event, corner, bounds, zoom);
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
            />
          ))}
      </div>
    );
  },
);

export type SelectionSizeProps = ResizeProps & {
  labels?: { width?: string; height?: string; group?: string };
};

export function SelectionSize({
  bounds,
  disabled,
  minWidth = 1,
  maxWidth = Infinity,
  onChange,
  labels,
}: SelectionSizeProps) {
  const [draft, setDraft] = useState<{ side: 'width' | 'height'; value: string }>();
  return (
    <div
      className="s2g-selection-size"
      role="group"
      aria-label={labels?.group ?? 'Linked dimensions'}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M10 7H7a5 5 0 0 0 0 10h3m4 0h3a5 5 0 0 0 0-10h-3M7 12h10" />
      </svg>
      {(['width', 'height'] as const).map((side) => {
        const ratio = bounds[side] / bounds.width;
        const value = Number(bounds[side].toFixed(2));
        function commit(input: HTMLInputElement) {
          if (input.validity.valid && input.valueAsNumber !== value) {
            onChange(resize(bounds, input.valueAsNumber / ratio, 'se'));
          }
          setDraft(undefined);
        }
        return (
          <label key={side}>
            {labels?.[side] ?? (side === 'width' ? 'Width (px)' : 'Height (px)')}
            <TextField
              type="number"
              required
              step="any"
              min={minWidth * ratio}
              max={maxWidth === Infinity ? undefined : maxWidth * ratio}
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
