'use client';

import { FieldActions } from './field-actions.js';

type RangeValue = { start: string; end: string };

type RangeActionsProps = {
  className: string;
  presets?: readonly (RangeValue & { label: string; disabledReason?: string })[];
  clearLabel?: string;
  readOnly?: boolean;
  value: RangeValue;
  onValueChange: (range: RangeValue) => void;
  isAvailable: (range: RangeValue) => boolean;
  isEqual: (left: string, right: string) => boolean;
};

export function RangeActions({
  className,
  presets,
  clearLabel,
  readOnly,
  value,
  onValueChange,
  isAvailable,
  isEqual,
}: RangeActionsProps) {
  return (
    <FieldActions
      className={className}
      presets={presets?.map(({ start, end, ...preset }) => ({ ...preset, value: { start, end } }))}
      clearLabel={clearLabel}
      onClear={value.start || value.end ? () => onValueChange({ start: '', end: '' }) : undefined}
      disabled={readOnly}
      value={value}
      onValueChange={onValueChange}
      isAvailable={isAvailable}
      isEqual={(a, b) => isEqual(a.start, b.start) && isEqual(a.end, b.end)}
    />
  );
}
