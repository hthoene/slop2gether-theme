'use client';

import { forwardRef, useId, useRef } from 'react';
import { Button } from './button.js';
import { classes, lockedChoiceProps } from './control.js';
import { FormGroup, type FormGroupProps } from './form-group.js';
import { useTexts } from './language.js';

export const ratingTexts = {
  formatValue: (value: number, max: number) =>
    `${value} out of ${max} ${max === 1 ? 'star' : 'stars'}`,
};

export type RatingProps = Omit<FormGroupProps, 'children' | 'defaultValue'> & {
  readOnly?: boolean;
  required?: boolean;
  clearLabel?: string;
  max?: number;
  step?: 1 | 0.5;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  formatValue?: (value: number, max: number) => string;
};

const star = 'M12 2 15 8.5 22 9.5 17 14.5 18.2 21.5 12 18.2 5.8 21.5 7 14.5 2 9.5 9 8.5Z';

function Star({ fill = 0 }: { fill?: number }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill={fill >= 1 ? 'currentColor' : 'none'}>
      <path d={star} />
      {fill > 0 && fill < 1 && (
        <path
          d={star}
          fill="currentColor"
          style={{ clipPath: `inset(0 ${100 - fill * 100}% 0 0)` }}
        />
      )}
    </svg>
  );
}

export const Rating = forwardRef<HTMLFieldSetElement, RatingProps>(function Rating(
  {
    name,
    value,
    defaultValue,
    max = 5,
    step = 1,
    readOnly,
    required,
    clearLabel,
    onValueChange,
    formatValue,
    className,
    ...group
  },
  ref,
) {
  const texts = useTexts('Rating', ratingTexts, { formatValue });
  const id = useId();
  const stars = useRef<HTMLDivElement>(null);
  const count = Number.isSafeInteger(max) && max > 0 ? max : 5;
  const scores = Array.from({ length: count }, (_, index) => index + 1);
  const score = Math.max(0, Math.min(count, value ?? defaultValue ?? 0));
  const ariaDisabled = group['aria-disabled'];
  const locked = lockedChoiceProps({ 'aria-disabled': ariaDisabled }, 'radio');

  function radio(option: number) {
    return (
      <input
        type="radio"
        name={name || id}
        form={group.form}
        value={option}
        aria-label={texts.formatValue(option, count)}
        aria-disabled={ariaDisabled}
        required={required}
        checked={value === undefined ? undefined : value === option}
        defaultChecked={value === undefined ? defaultValue === option : undefined}
        onChange={() => onValueChange?.(option)}
        {...locked}
      />
    );
  }

  function clearRating() {
    const selected = stars.current?.querySelector<HTMLInputElement>('input:checked');
    if (!selected) return;
    if (value === undefined) selected.checked = false;
    onValueChange?.(0);
    stars.current?.querySelector('input')?.focus();
  }

  return (
    <FormGroup {...group} className={classes('s2g-rating', className)} ref={ref}>
      <div className="s2g-rating-stars" ref={stars}>
        {scores.map((position) => {
          if (readOnly) return <Star key={position} fill={score - position + 1} />;
          if (step === 0.5) {
            return (
              <span className="s2g-rating-pair" key={position}>
                {radio(position - 0.5)}
                {radio(position)}
                <Star fill={0.5} />
              </span>
            );
          }
          return (
            <label key={position}>
              {radio(position)}
              <Star />
            </label>
          );
        })}
        {readOnly && <bdi>{texts.formatValue(score, count)}</bdi>}
        {clearLabel && !readOnly && !required && (
          <Button aria-disabled={ariaDisabled} onClick={clearRating}>
            {clearLabel}
          </Button>
        )}
      </div>
    </FormGroup>
  );
});
