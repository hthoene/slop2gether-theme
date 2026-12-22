'use client';

import { forwardRef, useLayoutEffect, useRef, type ReactNode } from 'react';
import { bindFilmstrip } from '@slop2gether/theme/components/filmstrip.mjs';
import { classes, type ControlProps } from './control.js';
import { IconButton } from './icon-button.js';
import { useTexts } from './language.js';

export const filmstripTexts = {
  previousLabel: 'Previous photo',
  nextLabel: 'Next photo',
};

export type FilmstripItem = {
  value: string;
  label: string;
  preview: ReactNode;
};

export type FilmstripProps = Omit<ControlProps<'div'>, 'children' | 'role'> & {
  label: string;
  items: readonly FilmstripItem[];
  value: string;
  onValueChange: (value: string) => void;
  previousLabel?: string;
  nextLabel?: string;
};

function Step({ label, previous }: { label: string; previous?: boolean }) {
  return (
    <IconButton label={label} title={label}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={previous ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
      </svg>
    </IconButton>
  );
}

export const Filmstrip = forwardRef<HTMLDivElement, FilmstripProps>(function Filmstrip(
  { label, items, value, onValueChange, previousLabel, nextLabel, className, ...props },
  ref,
) {
  const texts = useTexts('Filmstrip', filmstripTexts, { previousLabel, nextLabel });
  const track = useRef<HTMLDivElement>(null);
  const select = useRef(onValueChange);
  const empty = !items.length;
  useLayoutEffect(() => {
    select.current = onValueChange;
  }, [onValueChange]);
  useLayoutEffect(() => {
    if (track.current) return bindFilmstrip(track.current, (next) => select.current(next));
  }, [empty]);

  if (empty) return null;
  const current = items.find((item) => item.value === value) ?? items[0];
  return (
    <div
      {...props}
      ref={ref}
      className={classes('s2g-filmstrip', className)}
      role="group"
      aria-label={label}
    >
      <Step label={texts.previousLabel} previous />
      <div className="s2g-filmstrip-track" ref={track}>
        {items.map((item) => (
          <button
            key={item.value}
            type="button"
            value={item.value}
            aria-label={item.label}
            aria-current={item === current || undefined}
            tabIndex={item === current ? 0 : -1}
          >
            {item.preview}
          </button>
        ))}
      </div>
      <Step label={texts.nextLabel} />
    </div>
  );
});
