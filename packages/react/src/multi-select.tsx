import { forwardRef, useImperativeHandle, useRef } from 'react';
import { ActiveFilters } from './active-filters.js';
import { Combobox, type ComboboxOption, type ComboboxProps } from './combobox.js';
import { classes } from './control.js';

export type MultiSelectProps = Omit<
  ComboboxProps,
  'value' | 'onValueChange' | 'loadOptions' | 'loadingMessage' | 'errorMessage'
> & {
  value: readonly string[];
  onValueChange: (value: string[]) => void;
  selectedLabel?: string;
  removeLabel?: (label: string) => string;
  allSelectedMessage?: string;
};

function partitionOptions(options: readonly ComboboxOption[], value: readonly string[]) {
  const selected = new Map(value.map((id) => [id, id]));
  const available: ComboboxOption[] = [];
  for (const option of options) {
    if (selected.has(option.value)) selected.set(option.value, option.label);
    else available.push(option);
  }
  const filters = Array.from(selected, ([id, label]) => ({ id, label }));
  return { available, filters, allSelected: options.length > 0 && !available.length };
}

export const MultiSelect = forwardRef<HTMLInputElement, MultiSelectProps>(function MultiSelect(
  {
    options,
    value,
    onValueChange,
    selectedLabel = 'Selected options',
    removeLabel = (label) => `Remove ${label}`,
    allSelectedMessage = 'All options selected.',
    className,
    style,
    name,
    ...field
  },
  ref,
) {
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!, []);

  const { available, filters, allSelected } = partitionOptions(options, value);

  return (
    <fieldset
      className={classes('s2g-multi-select', className)}
      style={style}
      disabled={field.disabled}
    >
      <Combobox
        {...field}
        ref={input}
        options={available}
        value=""
        onValueChange={(id) => onValueChange([...value, id])}
        emptyMessage={allSelected ? allSelectedMessage : field.emptyMessage}
      />
      <div aria-live="polite">
        <ActiveFilters
          aria-label={selectedLabel}
          filters={filters}
          emptyFocusRef={input}
          removeLabel={({ label }) => removeLabel(label)}
          onRemove={(id) => onValueChange(value.filter((item) => item !== id))}
        />
      </div>
      {name &&
        filters.map(({ id }) => (
          <input key={id} type="hidden" name={name} value={id} form={field.form} />
        ))}
    </fieldset>
  );
});
