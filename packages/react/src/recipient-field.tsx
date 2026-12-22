'use client';

import {
  forwardRef,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import { ActiveFilters } from './active-filters.js';
import { ResultOptions, useSuggestions } from './combobox-options.js';
import { classes, isTextReadOnly, type ControlProps } from './control.js';
import { trackPopup } from './field-popup.js';
import { TextField } from './text-field.js';
import { useTexts } from './language.js';

export const recipientFieldTexts = {
  contactsLabel: 'Contacts',
  recipientsLabel: 'Recipients',
  addLabel: 'Add address',
  removeLabel: (address: string) => `Remove ${address}`,
  duplicateMessage: 'This address is already listed.',
  invalidMessage: 'Choose a contact or enter an address like name@example.com.',
  placeholder: 'Name or email',
};

export type RecipientFieldProps = Pick<
  ControlProps<'input'>,
  | 'id'
  | 'className'
  | 'style'
  | 'placeholder'
  | 'disabled'
  | 'readOnly'
  | 'aria-disabled'
  | 'aria-label'
  | 'aria-labelledby'
  | 'aria-invalid'
  | 'aria-describedby'
> & {
  contacts: readonly { name: string; email: string }[];
  value: readonly string[];
  onValueChange: (addresses: string[]) => void;
  query: string;
  onQueryChange: (text: string) => void;
  contactsLabel?: string;
  recipientsLabel?: string;
  removeLabel?: (address: string) => string;
  addLabel?: string;
  duplicateMessage?: string;
  invalidMessage?: string;
};

function validAddress(email: string) {
  const [local, domain, extra] = email.split('@');
  return (
    extra === undefined &&
    !!domain?.includes('.') &&
    local.length <= 64 &&
    email.length <= 254 &&
    local.split('.').every((part) => /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+$/i.test(part)) &&
    domain.split('.').every((part) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(part))
  );
}

export function recipientIssue(address: string, value: readonly string[]) {
  const email = address.trim();
  if (!validAddress(email)) return 'invalid';
  if (value.some((item) => item.toLowerCase() === email.toLowerCase())) return 'duplicate';
}

function useContacts(
  contacts: RecipientFieldProps['contacts'],
  value: readonly string[],
  query: string,
  addLabel: string,
) {
  const email = query.trim();
  const issue = email && recipientIssue(email, value);
  const known = new Set(value.map((item) => item.toLowerCase()));
  const term = email.toLowerCase();
  const options = [];
  const others = [];
  for (const contact of contacts) {
    const key = contact.email.toLowerCase();
    if (known.has(key) || !validAddress(contact.email)) continue;
    known.add(key);
    const option = { label: contact.name, value: contact.email, description: contact.email };
    if (key === term) options.unshift(option);
    else if (contact.name.toLowerCase().startsWith(term)) options.push(option);
    else others.push(option);
  }
  if (email && !issue && !known.has(term)) {
    options.unshift({ label: addLabel, value: email, description: email });
  }
  const results = useSuggestions(
    { options: [...options, ...others], searchMode: 'words', ignoreAccents: true },
    query,
  );
  return { results, issue };
}

export const RecipientField = forwardRef<HTMLInputElement, RecipientFieldProps>(
  function RecipientField(props, ref) {
    const {
      contacts,
      value,
      onValueChange,
      query,
      onQueryChange,
      contactsLabel,
      recipientsLabel,
      addLabel,
      removeLabel,
      duplicateMessage,
      invalidMessage,
      className,
      style,
      placeholder,
      ...field
    } = props;
    const texts = useTexts('RecipientField', recipientFieldTexts, {
      contactsLabel,
      recipientsLabel,
      addLabel,
      removeLabel,
      duplicateMessage,
      invalidMessage,
      placeholder,
    });
    const input = useRef<HTMLInputElement>(null);
    const popup = useRef<HTMLDivElement>(null);
    const listId = useId();
    const [index, setIndex] = useState<number>();
    const [checked, setChecked] = useState(true);
    const { results, issue } = useContacts(contacts, value, query, texts.addLabel);
    const { matches } = results;
    const locked = field.disabled || isTextReadOnly(field);
    const open = !locked && index !== undefined && matches.length > 0 && issue !== 'duplicate';
    const active = open && index !== undefined && matches[index] ? index : -1;
    const error =
      issue === 'duplicate' ? texts.duplicateMessage : checked && issue && texts.invalidMessage;
    const errorId = listId + '-error';
    const describedBy = [field['aria-describedby'], error && errorId].filter(Boolean).join(' ');

    useImperativeHandle(ref, () => input.current!, []);
    useLayoutEffect(() => {
      if (input.current?.matches(':focus')) input.current.scrollIntoView({ block: 'nearest' });
    }, [value.length]);
    useLayoutEffect(() => {
      if (open) return trackPopup(input.current!, popup.current!);
    }, [open]);
    useLayoutEffect(() => {
      if (active >= 0) {
        popup.current
          ?.querySelector('[aria-selected="true"]')
          ?.scrollIntoView({ block: 'nearest' });
      }
    }, [active, query]);

    function add(email: string) {
      if (locked || recipientIssue(email, value)) return;
      onValueChange([...value, email]);
      onQueryChange('');
      setIndex(undefined);
      setChecked(false);
      input.current?.focus();
    }

    function navigate(event: KeyboardEvent<HTMLInputElement>) {
      if (locked || event.nativeEvent.isComposing || event.ctrlKey || event.metaKey) return;
      const { key } = event;
      if (key === 'Escape' && open) {
        event.stopPropagation();
        setIndex(undefined);
      } else if (key === 'ArrowDown' || key === 'ArrowUp') {
        if (!matches.length) return;
        const last = matches.length - 1;
        if (key === 'ArrowDown') setIndex(active === last ? 0 : active + 1);
        else setIndex(active <= 0 ? last : active - 1);
      } else if (key === 'Enter' || key === ',' || key === ';') {
        if (active >= 0) add(matches[active].value);
        else if (query.trim() && !issue) add(query.trim());
        else setChecked(true);
      } else return;
      event.preventDefault();
    }

    return (
      <div className={classes('s2g-recipient-field', className)} style={style}>
        <ActiveFilters
          aria-label={texts.recipientsLabel}
          filters={value.map((email) => ({ id: email, label: email }))}
          emptyFocusRef={input}
          readOnly={locked}
          removeLabel={({ id }) => texts.removeLabel(id)}
          onRemove={(id) => onValueChange(value.filter((email) => email !== id))}
        />
        <div className="s2g-combobox">
          <TextField
            {...field}
            ref={input}
            placeholder={texts.placeholder}
            role="combobox"
            inputMode="email"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            aria-autocomplete="list"
            aria-expanded={open}
            aria-controls={listId}
            aria-activedescendant={active >= 0 ? listId + '-' + active : undefined}
            aria-invalid={error ? true : field['aria-invalid']}
            aria-describedby={describedBy || undefined}
            value={query}
            onChange={(event) => {
              onQueryChange(event.currentTarget.value);
              setIndex(0);
              setChecked(false);
            }}
            onClick={() => {
              setChecked(false);
              setIndex(query.trim() ? 0 : -1);
            }}
            onBlur={() => {
              setIndex(undefined);
              setChecked(true);
            }}
            onKeyDown={navigate}
          />
          <div ref={popup} popover="manual" onMouseDown={(event) => event.preventDefault()}>
            <div role="listbox" id={listId} aria-label={texts.contactsLabel}>
              {open && (
                <ResultOptions
                  results={{ ...results, active, ignoreAccents: true }}
                  listId={listId}
                  choose={({ value }) => add(value)}
                />
              )}
            </div>
          </div>
        </div>
        <div role="status" id={errorId}>
          {error}
        </div>
      </div>
    );
  },
);
