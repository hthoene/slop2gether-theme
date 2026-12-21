import { Button } from './button.js';
import { Stack } from './stack.js';

type RangeValue = { start: string; end: string };

type RangeActionsProps = {
  className: string;
  presets?: readonly (RangeValue & { label: string })[];
  clearLabel?: string;
  readOnly?: boolean;
  value: RangeValue;
  onValueChange: (range: RangeValue) => void;
  isAvailable: (range: RangeValue) => boolean;
  isEqual: (left: string, right: string) => boolean;
};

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
  const empty = !value.start && !value.end;

  return (
    <Stack className={className} direction="row" gap="small">
      {presets.map(({ label, start, end }, index) => {
        const disabled = !isAvailable({ start, end });
        const active = !disabled && current === index;

        return (
          <Button
            key={label}
            disabled={readOnly || disabled}
            variant={active ? 'primary' : 'secondary'}
            aria-current={active || undefined}
            onClick={() => onValueChange({ start, end })}
          >
            {label}
          </Button>
        );
      })}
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
