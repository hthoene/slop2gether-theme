import { forwardRef, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { ActiveFilters } from './active-filters.js';
import { Combobox, type ComboboxOption, type ComboboxProps } from './combobox.js';
import { classes } from './control.js';

export type MultiSelectProps = Omit<ComboboxProps, 'value' | 'onValueChange'> & {
  value: readonly string[];
  onValueChange: (value: string[]) => void;
  selectedLabel?: string;
  removeLabel?: (label: string) => string;
  allSelectedMessage?: string;
};

function useMultiSelectOptions(
  options: readonly ComboboxOption[],
  value: readonly string[],
  loadOptions: ComboboxProps['loadOptions'],
) {
  const [loaded, setLoaded] = useState<readonly ComboboxOption[]>([]);
  const search = useMemo<ComboboxProps['loadOptions']>(() => {
    if (!loadOptions) return;
    const ids = new Set(value);
    return async (query, signal) => {
      const results = await loadOptions(query, signal);
      if (signal.aborted) return [];
      const matches = results.filter((option) => !ids.has(option.value));
      setLoaded((previous) => [...previous.filter((option) => ids.has(option.value)), ...matches]);
      return matches;
    };
  }, [loadOptions, value]);

  const selected = new Map(value.map((id) => [id, id]));
  for (const option of loaded) {
    if (selected.has(option.value)) selected.set(option.value, option.label);
  }
  const available: ComboboxOption[] = [];
  for (const option of options) {
    if (selected.has(option.value)) selected.set(option.value, option.label);
    else available.push(option);
  }
  const filters = Array.from(selected, ([id, label]) => ({ id, label }));
  const allSelected = !loadOptions && options.length > 0 && !available.length;
  return { available, search, filters, allSelected };
}

export const MultiSelect = forwardRef<HTMLInputElement, MultiSelectProps>(function MultiSelect(
  {
    options,
    loadOptions,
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

  const { available, search, filters, allSelected } = useMultiSelectOptions(
    options,
    value,
    loadOptions,
  );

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
        loadOptions={search}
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
