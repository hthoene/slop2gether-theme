'use client';

import { useId } from 'react';
import { Button, type ButtonProps } from './button.js';
import { Stack } from './stack.js';

type FieldActionsProps<T> = {
  className: string;
  presets?: readonly { label: string; value: T; disabledReason?: string }[];
  clearLabel?: string;
  onClear?: () => void;
  disabled?: boolean;
  value: T;
  onValueChange: (value: T) => void;
  isAvailable: (value: T) => boolean;
  isEqual?: (left: T, right: T) => boolean;
};

function PresetButton({ reason, ...props }: ButtonProps & { reason?: string }) {
  const id = useId();
  if (!reason) return <Button {...props} />;

  return (
    <Stack align="center" gap="small">
      <Button {...props} aria-describedby={id} />
      <small id={id}>
        <bdi>{reason}</bdi>
      </small>
    </Stack>
  );
}

export function FieldActions<T>({
  className,
  presets = [],
  clearLabel,
  onClear,
  disabled,
  value,
  onValueChange,
  isAvailable,
  isEqual = Object.is,
}: FieldActionsProps<T>) {
  const clearText = clearLabel?.trim();
  if (!presets.length && !clearText) return null;
  const current = presets.findIndex((preset) => isEqual(preset.value, value));

  let align: 'start' | undefined;
  const actions = presets.map(({ label, value, disabledReason }, index) => {
    const available = isAvailable(value);
    const active = available && current === index;
    const reason = available ? undefined : disabledReason?.trim();
    if (reason) align = 'start';
    return (
      <PresetButton
        key={label}
        disabled={disabled || !available}
        reason={reason}
        variant={active ? 'primary' : 'secondary'}
        aria-current={active || undefined}
        onClick={() => onValueChange(value)}
      >
        {label}
      </PresetButton>
    );
  });
  return (
    <Stack className={className} direction="row" gap="small" align={align}>
      {actions}
      {clearText && (
        <Button disabled={disabled} aria-disabled={!onClear || undefined} onClick={onClear}>
          {clearText}
        </Button>
      )}
    </Stack>
  );
}
