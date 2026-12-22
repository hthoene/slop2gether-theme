import { forwardRef, useId, useRef, useState } from 'react';
import { ActiveFilters } from './active-filters.js';
import { Avatar } from './avatar.js';
import { Checkbox } from './checkbox.js';
import { useSuggestions } from './combobox-options.js';
import { classes, type ControlProps } from './control.js';
import { Radio } from './radio.js';
import { SearchField } from './search-field.js';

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

function describeResults(count: number, selected: number) {
  const results = count === 0 ? 'No matches' : count === 1 ? '1 contact' : count + ' contacts';
  return results + ' · ' + selected + ' selected';
}

export const ContactPicker = forwardRef<HTMLDivElement, ContactPickerProps>(function ContactPicker(
  {
    label,
    contacts,
    value,
    onValueChange,
    multiple,
    searchLabel = 'Search contacts',
    clearLabel,
    selectedLabel = 'Selected contacts',
    hint = multiple ? 'Choose one or more people' : 'Choose one person',
    removeLabel = (name) => 'Remove ' + name,
    formatResults = describeResults,
    className,
    ...props
  },
  ref,
) {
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
        aria-label={searchLabel}
        placeholder={searchLabel}
        clearLabel={clearLabel}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        resultCount={matches.length}
        formatResults={(count) => formatResults(count, value.length)}
      />
      {!value.length && <span>{hint}</span>}
      <ActiveFilters
        aria-label={selectedLabel}
        filters={value.map((id) => ({ id, label: names.get(id) ?? id }))}
        emptyFocusRef={search}
        removeLabel={({ label }) => removeLabel(label)}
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
