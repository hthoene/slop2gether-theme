import { forwardRef, useId, type ReactNode } from 'react';
import { Checkbox } from './checkbox.js';
import { classes, type ControlProps } from './control.js';
import { FormField, type FormFieldProps } from './form-field.js';
import { Select } from './select.js';
import { TextField } from './text-field.js';

export type PropertyInspectorProps = ControlProps<'aside'> & {
  summary: ReactNode;
};

export const PropertyInspector = forwardRef<HTMLElement, PropertyInspectorProps>(
  function PropertyInspector({ summary, children, className, ...props }, ref) {
    return (
      <aside
        aria-label="Properties"
        {...props}
        ref={ref}
        className={classes('s2g-property-inspector', className)}
      >
        <div role="status">{summary}</div>
        {children}
      </aside>
    );
  },
);

type Selection<T> = {
  values: readonly T[];
  onValueChange: (value: T) => void;
};

export type InspectorFieldProps = Pick<FormFieldProps, 'label' | 'hint' | 'error'> & {
  mixedLabel?: string;
  disabled?: boolean;
} & (
    | (Selection<string> & { type?: 'text' })
    | (Selection<string> & {
        type: 'select';
        options: readonly { label: string; value: string }[];
      })
    | (Selection<boolean> & { type: 'checkbox' })
  );

function controlFor(field: InspectorFieldProps, mixed: boolean, description: string) {
  const { disabled, mixedLabel = 'Mixed' } = field;
  if (field.type === 'checkbox') {
    return (
      <Checkbox
        disabled={disabled}
        checked={!mixed && field.values[0]}
        indeterminate={mixed}
        onChange={(event) => field.onValueChange(event.currentTarget.checked)}
      />
    );
  }

  const value = mixed ? '' : field.values[0];
  const change = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    field.onValueChange(event.currentTarget.value);

  if (field.type === 'select') {
    return (
      <Select disabled={disabled} value={value} onChange={change}>
        {mixed && (
          <option value="" disabled hidden>
            {mixedLabel}
          </option>
        )}
        {field.options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
    );
  }

  return (
    <TextField
      disabled={disabled}
      value={value}
      placeholder={mixed ? mixedLabel : undefined}
      aria-describedby={mixed ? description : undefined}
      onChange={change}
    />
  );
}

export function InspectorField(props: InspectorFieldProps) {
  const description = useId();
  const { values, label, hint, error, mixedLabel = 'Mixed' } = props;
  if (!values.length) return null;
  const mixed = values.some((value) => value !== values[0]);
  return (
    <>
      {mixed && (props.type ?? 'text') === 'text' && (
        <span id={description} hidden>
          {mixedLabel}
        </span>
      )}
      <FormField label={label} hint={hint} error={error} data-mixed={mixed || undefined}>
        {controlFor(props, mixed, description)}
      </FormField>
    </>
  );
}
