import { Button } from './button.js';
import { Stack } from './stack.js';

type FieldActionsProps = {
  className: string;
  presets?: readonly { label: string; value: string }[];
  clearLabel?: string;
  disabled?: boolean;
  value: string;
  onValueChange: (value: string) => void;
  isAvailable: (value: string) => boolean;
  isEqual?: (left: string, right: string) => boolean;
};

export function FieldActions({
  className,
  presets = [],
  clearLabel,
  disabled,
  value,
  onValueChange,
  isAvailable,
  isEqual = Object.is,
}: FieldActionsProps) {
  const clearText = clearLabel?.trim();
  if (!presets.length && !clearText) return null;
  const current = presets.findIndex((preset) => isEqual(preset.value, value));

  return (
    <Stack className={className} direction="row" gap="small">
      {presets.map(({ label, value }, index) => {
        const available = isAvailable(value);
        const active = available && current === index;
        return (
          <Button
            key={label}
            disabled={disabled || !available}
            aria-current={active || undefined}
            variant={active ? 'primary' : 'secondary'}
            onClick={() => onValueChange(value)}
          >
            {label}
          </Button>
        );
      })}
      {clearText && (
        <Button
          disabled={disabled}
          aria-disabled={!value || undefined}
          onClick={value ? () => onValueChange('') : undefined}
        >
          {clearText}
        </Button>
      )}
    </Stack>
  );
}
