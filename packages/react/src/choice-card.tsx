'use client';

import { forwardRef, useId } from 'react';
import { Checkbox, type CheckboxProps } from './checkbox.js';
import { Radio } from './radio.js';

export type ChoiceCardProps = Omit<CheckboxProps, 'aria-label' | 'aria-labelledby'> & {
  type: 'radio' | 'checkbox';
  label: string;
  description?: string;
  disabledReason?: string;
};

export const ChoiceCard = forwardRef<HTMLInputElement, ChoiceCardProps>(function ChoiceCard(
  { type, label, description, disabledReason, ...props },
  ref,
) {
  const Input = type === 'radio' ? Radio : Checkbox;
  const labelId = useId();
  const descriptionId = useId();
  const reasonId = useId();
  const unavailable =
    props.disabled || props['aria-disabled'] === true || props['aria-disabled'] === 'true';
  const reason = unavailable ? disabledReason?.trim() : undefined;
  const descriptions = [
    description && descriptionId,
    reason && reasonId,
    props['aria-describedby'],
  ].filter(Boolean);

  return (
    <label className="s2g-choice s2g-choice-card">
      <Input
        {...props}
        ref={ref}
        aria-labelledby={labelId}
        aria-describedby={descriptions.join(' ') || undefined}
      />
      <span>
        <strong id={labelId}>{label}</strong>
        {description && <span id={descriptionId}>{description}</span>}
        {reason && <small id={reasonId}>{reason}</small>}
      </span>
    </label>
  );
});
