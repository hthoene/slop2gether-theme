'use client';

import { forwardRef, useId, useRef, useState } from 'react';
import { ActiveFilters } from './active-filters.js';
import { Avatar } from './avatar.js';
import { Checkbox } from './checkbox.js';
import { useSuggestions } from './combobox-options.js';
import { classes, type ControlProps } from './control.js';
import { Radio } from './radio.js';
import { SearchField } from './search-field.js';
import { useTexts } from './language.js';

export const contactPickerTexts = {
  hint: 'Choose one person',
  hintMultiple: 'Choose one or more people',
  searchLabel: 'Search contacts',
  selectedLabel: 'Selected contacts',
  removeLabel: (name: string) => `Remove ${name}`,
  formatResults: (count: number, selected: number) => {
    const contacts = count === 1 ? '1 contact' : `${count} contacts`;
    return `${count ? contacts : 'No matches'} · ${selected} selected`;
  },
};

export type ContactPickerProps = Omit<ControlProps<'div'>, 'children' | 'role'> & {
  label: string;
  contacts: readonly { id: string; name: string; detail?: string }[];
  value: readonly string[];
  onValueChange: (ids: string[]) => void;
  multiple?: boolean;
  searchLabel?: string;
  clearLabel?: string;
  selectedLabel?: string;
  hint?: string;
  removeLabel?: (name: string) => string;
  formatResults?: (count: number, selected: number) => string;
};

export const ContactPicker = forwardRef<HTMLDivElement, ContactPickerProps>(function ContactPicker(
  {
    label,
    contacts,
    value,
    onValueChange,
    multiple,
    searchLabel,
    clearLabel,
    selectedLabel,
    hint,
    removeLabel,
    formatResults,
    className,
    ...props
  },
  ref,
) {
  const texts = useTexts('ContactPicker', contactPickerTexts, {
    searchLabel,
    selectedLabel,
    removeLabel,
    formatResults,
  });
  const instruction = hint ?? (multiple ? texts.hintMultiple : texts.hint);
  const group = useId();
  const search = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const options = contacts.map(({ id, name, detail }) => ({
    value: id,
    label: name,
    description: detail,
  }));
  const { matches } = useSuggestions({ options, searchMode: 'words', ignoreAccents: true }, query);
  const names = new Map(contacts.map(({ id, name }) => [id, name]));
  const Choice = multiple ? Checkbox : Radio;

  function remove(id: string) {
    onValueChange(value.filter((item) => item !== id));
  }

  return (
    <div
      {...props}
      ref={ref}
      role="group"
      aria-label={label}
      className={classes('s2g-contact-picker', className)}
    >
      <SearchField
        ref={search}
        aria-label={texts.searchLabel}
        placeholder={texts.searchLabel}
        clearLabel={clearLabel}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        resultCount={matches.length}
        formatResults={(count) => texts.formatResults(count, value.length)}
      />
      {!value.length && <span>{instruction}</span>}
      <ActiveFilters
        aria-label={texts.selectedLabel}
        filters={value.map((id) => ({ id, label: names.get(id) ?? id }))}
        emptyFocusRef={search}
        removeLabel={({ label }) => texts.removeLabel(label)}
        onRemove={remove}
      />
      <div key={query} className="s2g-contact-results">
        {matches.map(({ value: id, label: name, description }) => (
          <label key={id}>
            <Avatar aria-hidden="true" name={name} />
            <span>
              <strong dir="auto">{name}</strong>
              {description && <span dir="auto">{description}</span>}
            </span>
            <Choice
              name={multiple ? undefined : group}
              value={id}
              checked={value.includes(id)}
              onChange={(event) => {
                if (!event.target.checked) remove(id);
                else onValueChange(multiple ? [...value, id] : [id]);
              }}
            />
          </label>
        ))}
      </div>
    </div>
  );
});
