import { useId } from 'react';
import { Button, type ButtonProps } from './button.js';
import { Stack } from './stack.js';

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

export function RangeActions({
  className,
  presets = [],
  clearLabel,
  readOnly,
  value,
  onValueChange,
  isAvailable,
  isEqual,
}: RangeActionsProps) {
  const clearText = clearLabel?.trim();
  if (!presets.length && !clearText) return null;
  const current = presets.findIndex(
    ({ start, end }) => isEqual(start, value.start) && isEqual(end, value.end),
  );
  let align: 'start' | undefined;
  const actions = presets.map(({ label, start, end, disabledReason }, index) => {
    const disabled = !isAvailable({ start, end });
    const active = !disabled && current === index;
    const reason = disabled ? disabledReason?.trim() : undefined;
    if (reason) align = 'start';
    return (
      <PresetButton
        key={label}
        disabled={readOnly || disabled}
        reason={reason}
        variant={active ? 'primary' : 'secondary'}
        aria-current={active || undefined}
        onClick={() => onValueChange({ start, end })}
      >
        {label}
      </PresetButton>
    );
  });
  const empty = !value.start && !value.end;

  return (
    <Stack className={className} direction="row" gap="small" align={align}>
      {actions}
      {clearText && (
        <Button
          disabled={readOnly}
          aria-disabled={empty || undefined}
          onClick={empty ? undefined : () => onValueChange({ start: '', end: '' })}
        >
          {clearText}
        </Button>
      )}
    </Stack>
  );
}
