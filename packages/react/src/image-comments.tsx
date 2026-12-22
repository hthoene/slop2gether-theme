'use client';

import { forwardRef, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { useTexts } from './language.js';

export type ImagePoint = { x: number; y: number };
export type ImageCommentPin = ImagePoint & { id: string; label: string; resolved?: boolean };

export const imageCommentsTexts = {
  place: 'Select a spot on the image to comment.',
  keys: 'Move with arrow keys. Press Enter to add a comment.',
  pin: 'Pin',
  show: 'Show on image',
  resolved: 'Resolved',
  list: 'Image comments',
};

export type ImageCommentsProps = ControlProps<'div'> & {
  label: string;
  pins: readonly ImageCommentPin[];
  selectedId: string | null;
  onPinSelect: (id: string) => void;
  onAdd: (point: ImagePoint) => void;
  renderDiscussion: (id: string) => ReactNode;
  labels?: Partial<typeof imageCommentsTexts>;
};

function clamp(value: number) {
  return Math.min(1, Math.max(0, value));
}

function position({ x, y }: ImagePoint) {
  return { left: clamp(x) * 100 + '%', top: clamp(y) * 100 + '%' };
}

function Artwork({
  onAdd,
  copy,
  children,
}: Pick<ImageCommentsProps, 'onAdd' | 'children'> & { copy: typeof imageCommentsTexts }) {
  const hint = useId();
  const [cursor, setCursor] = useState({ x: 0.5, y: 0.5 });
  function move(event: KeyboardEvent) {
    const { key, shiftKey } = event;
    const dx = Number(key === 'ArrowRight') - Number(key === 'ArrowLeft');
    const dy = Number(key === 'ArrowDown') - Number(key === 'ArrowUp');
    if (!dx && !dy) return;
    event.preventDefault();
    const step = shiftKey ? 0.1 : 0.01;
    setCursor(({ x, y }) => ({ x: clamp(x + dx * step), y: clamp(y + dy * step) }));
  }

  return (
    <div data-artwork="">
      <div data-frame="">
        <button
          type="button"
          data-place=""
          aria-label={copy.place}
          aria-describedby={hint}
          onKeyDown={move}
          onClick={(event) => {
            if (!event.detail) return onAdd(cursor);
            const box = event.currentTarget.getBoundingClientRect();
            onAdd({
              x: clamp((event.clientX - box.left) / box.width),
              y: clamp((event.clientY - box.top) / box.height),
            });
          }}
        />
        <span data-cursor="" style={position(cursor)} />
        {children}
      </div>
      <div data-guide="">{copy.place}</div>
      <span id={hint} data-hint="" aria-live="polite">
        {copy.keys} {Math.round(cursor.x * 100)}%, {Math.round(cursor.y * 100)}%
      </span>
    </div>
  );
}

export const ImageComments = forwardRef<HTMLDivElement, ImageCommentsProps>(function ImageComments(
  {
    label,
    children,
    pins,
    selectedId,
    onPinSelect,
    onAdd,
    renderDiscussion,
    labels,
    className,
    ...props
  },
  ref,
) {
  const copy = useTexts('ImageComments', imageCommentsTexts, labels);
  const marker = useRef<HTMLButtonElement>(null);
  const row = useRef<HTMLButtonElement>(null);
  const discussion = useRef<HTMLDivElement>(null);
  const index = pins.findIndex((pin) => pin.id === selectedId);
  const current = pins[index];

  function open(id: string) {
    onPinSelect(id);
    requestAnimationFrame(() => {
      row.current?.scrollIntoView({ block: 'nearest' });
      discussion.current?.focus({ preventScroll: true });
      discussion.current?.scrollIntoView({ block: 'nearest' });
    });
  }

  return (
    <div
      {...props}
      ref={ref}
      className={classes('s2g-image-comments', className)}
      role="group"
      aria-label={label}
    >
      <Artwork
        onAdd={(point) => {
          onAdd(point);
          requestAnimationFrame(() => row.current?.scrollIntoView({ block: 'nearest' }));
        }}
        copy={copy}
      >
        {children}
        {pins.map((pin, number) => (
          <button
            type="button"
            key={pin.id}
            ref={pin === current ? marker : undefined}
            data-pin=""
            data-left={pin.x > 0.5 || undefined}
            data-above={pin.y > 0.5 || undefined}
            style={position(pin)}
            aria-label={`${copy.pin} ${number + 1}, ${pin.label}${pin.resolved ? ', ' + copy.resolved : ''}`}
            aria-current={pin === current || undefined}
            onClick={() => open(pin.id)}
          >
            {number + 1}
          </button>
        ))}
      </Artwork>
      <div data-panel="">
        <strong>{copy.list}</strong>
        <ol role="list">
          {pins.map((pin, number) => (
            <li key={pin.id}>
              <button
                ref={pin === current ? row : undefined}
                type="button"
                aria-current={pin === current || undefined}
                onClick={() => open(pin.id)}
              >
                <b>{number + 1}</b>
                <bdi>{pin.label}</bdi>
                {pin.resolved && <span>{copy.resolved}</span>}
              </button>
            </li>
          ))}
        </ol>
        {current && (
          <div
            data-discussion=""
            ref={discussion}
            role="group"
            tabIndex={-1}
            aria-label={`${copy.pin} ${index + 1}`}
          >
            <div data-heading="">
              <strong>
                {copy.pin} {index + 1}
              </strong>
              <Button onClick={() => marker.current?.focus()}>{copy.show}</Button>
            </div>
            <div key={current.id}>{renderDiscussion(current.id)}</div>
          </div>
        )}
      </div>
    </div>
  );
});
