'use client';

import { forwardRef, useId, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { ActiveFilters, type ActiveFiltersProps } from './active-filters.js';
import { Combobox, type ComboboxOption, type ComboboxProps } from './combobox.js';
import { classes } from './control.js';
import { useTexts } from './language.js';

export const multiSelectTexts = {
  fixedLabel: (label: string) => `Required: ${label}`,
  selectedLabel: 'Selected options',
  readOnlyLabel: 'Read only',
  moreLabel: (count: number) => (count === 1 ? 'Show 1 more option' : `Show ${count} more options`),
  collapseLabel: 'Show fewer options',
  removeLabel: (label: string) => `Remove ${label}`,
  allSelectedMessage: 'All options selected.',
  selectionCount: (count: number, limit: number) => `${count} of ${limit} selected`,
  unlimitedCountLabel: (count: number) => `${count} selected`,
  limitMessage: 'Limit reached. Remove a choice to add another.',
  fixedLimitMessage: 'Selection limit reached.',
  noSelectionsMessage: 'No selections allowed.',
};

type SelectionCountProps = {
  maxSelections?: number;
  selectionCount?: boolean | ((count: number, limit: number) => string);
  unlimitedCountLabel?: (count: number) => string;
};

export type MultiSelectProps = Omit<ComboboxProps, 'value' | 'onValueChange'> &
  SelectionCountProps &
  Pick<ActiveFiltersProps, 'maxVisible' | 'moreLabel' | 'collapseLabel'> & {
    value: readonly string[];
    onValueChange: (value: string[]) => void;
    fixedValues?: readonly string[];
    fixedLabel?: (label: string) => string;
    selectedLabel?: string;
    readOnlyLabel?: string;
    clearAllLabel?: string;
    removeLabel?: (label: string) => string;
    allSelectedMessage?: string;
    limitMessage?: string;
  };

function formatSelectionCount(
  count: number,
  { maxSelections, selectionCount, unlimitedCountLabel }: SelectionCountProps,
  texts: typeof multiSelectTexts,
) {
  if (!selectionCount) return;
  if (maxSelections === undefined) {
    if (unlimitedCountLabel) return unlimitedCountLabel(count);
    if (selectionCount === true) return texts.unlimitedCountLabel(count);
    return;
  }
  return typeof selectionCount === 'function'
    ? selectionCount(count, maxSelections)
    : texts.selectionCount(count, maxSelections);
}

function useMultiSelectOptions(
  options: readonly ComboboxOption[],
  value: readonly string[],
  loadOptions: ComboboxProps['loadOptions'],
  fixedValues?: readonly string[],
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

  const selected = new Map<string, ComboboxOption | undefined>(value.map((id) => [id, undefined]));
  for (const option of loaded) {
    if (selected.has(option.value)) selected.set(option.value, option);
  }
  const unselected: ComboboxOption[] = [];
  for (const option of options) {
    if (selected.has(option.value)) {
      const description = option.description ?? selected.get(option.value)?.description;
      selected.set(option.value, { ...option, description });
    } else unselected.push(option);
  }
  const fixed = new Set(fixedValues);
  const filters = Array.from(selected, ([id, option]) => {
    const label = option?.label ?? id;
    return {
      id,
      fixed: fixed.has(id),
      label: option?.description ? `${label} (${option.description})` : label,
    };
  });
  const allSelected = !loadOptions && options.length > 0 && !unselected.length;
  return { unselected, search, filters, allSelected };
}

export const MultiSelect = forwardRef<HTMLInputElement, MultiSelectProps>(function MultiSelect(
  {
    options,
    loadOptions,
    searchMode,
    ignoreAccents,
    minQueryLength,
    debounceMs,
    value,
    onValueChange,
    fixedValues,
    fixedLabel,
    selectedLabel,
    readOnly,
    readOnlyLabel,
    maxVisible,
    moreLabel,
    collapseLabel,
    clearAllLabel,
    removeLabel,
    allSelectedMessage,
    maxSelections,
    selectionCount,
    unlimitedCountLabel,
    limitMessage,
    className,
    style,
    name,
    ...field
  },
  ref,
) {
  const texts = useTexts('MultiSelect', multiSelectTexts, {
    fixedLabel,
    selectedLabel,
    readOnlyLabel,
    moreLabel,
    collapseLabel,
    removeLabel,
    allSelectedMessage,
  });
  const statusId = useId();
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!, []);

  const { unselected, search, filters, allSelected } = useMultiSelectOptions(
    options,
    value,
    loadOptions,
    fixedValues,
  );

  const locked = readOnly || field['aria-disabled'] === true || field['aria-disabled'] === 'true';
  const showLimit = !locked && maxSelections !== undefined && filters.length >= maxSelections;
  const placeholder = locked
    ? texts.readOnlyLabel
    : showLimit
      ? `${filters.length} / ${maxSelections}`
      : field.placeholder;
  const countLabel = formatSelectionCount(
    filters.length,
    { maxSelections, selectionCount, unlimitedCountLabel },
    texts,
  );
  const defaultLimitMessage =
    maxSelections === 0
      ? texts.noSelectionsMessage
      : filters.every((filter) => filter.fixed)
        ? texts.fixedLimitMessage
        : texts.limitMessage;
  const description = field['aria-describedby'];

  return (
    <fieldset
      className={classes('s2g-multi-select', className)}
      style={style}
      disabled={field.disabled}
    >
      <Combobox
        {...field}
        ref={input}
        readOnly={locked || showLimit}
        placeholder={placeholder}
        aria-describedby={
          countLabel || showLimit ? [description, statusId].filter(Boolean).join(' ') : description
        }
        options={unselected}
        loadOptions={search}
        searchMode={searchMode}
        ignoreAccents={ignoreAccents}
        minQueryLength={minQueryLength}
        debounceMs={debounceMs}
        value=""
        onValueChange={(id) => onValueChange([...value, id])}
        emptyMessage={allSelected ? texts.allSelectedMessage : field.emptyMessage}
      />
      <div aria-live="polite">
        <ActiveFilters
          aria-label={texts.selectedLabel}
          filters={filters}
          readOnly={locked}
          maxVisible={maxVisible}
          moreLabel={texts.moreLabel}
          collapseLabel={texts.collapseLabel}
          emptyFocusRef={input}
          clearAllLabel={clearAllLabel}
          onClearAll={
            clearAllLabel ? (remaining) => onValueChange(remaining.map(({ id }) => id)) : undefined
          }
          fixedLabel={({ label }) => texts.fixedLabel(label)}
          removeLabel={({ label }) => texts.removeLabel(label)}
          onRemove={(id) => onValueChange(value.filter((item) => item !== id))}
        />
      </div>
      {(maxSelections !== undefined || countLabel) && (
        <div id={statusId} role="status" dir="auto">
          {countLabel && <div dir="auto">{countLabel}</div>}
          {showLimit && (limitMessage ?? defaultLimitMessage)}
        </div>
      )}
      {name &&
        filters.map(({ id }) => (
          <input key={id} type="hidden" name={name} value={id} form={field.form} />
        ))}
    </fieldset>
  );
});
