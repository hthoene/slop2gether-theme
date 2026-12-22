# RecipientField

Use a single field for contact lookup and new email addresses. Load
`components/recipient-field.css` with the base. It includes [Combobox](combobox.md) and
[ActiveFilters](active-filters.md). For general tags or pasting lists, use
[TagInput](tag-input.md).

```html
<div data-s2g-theme="keynote">
  <label for="to">To</label>
  <div class="s2g-recipient-field">
    <ul class="s2g-active-filters" role="list" aria-label="Recipients">
      <li>
        <button type="button" aria-label="Remove june@booth.example">
          <span dir="auto">june@booth.example</span>
          <svg aria-hidden="true" viewBox="0 0 16 16" stroke="currentColor">
            <path d="M4 4l8 8M12 4l-8 8" stroke-width="1.75" />
          </svg>
        </button>
      </li>
    </ul>
    <div class="s2g-combobox">
      <input
        id="to"
        class="s2g-text-field"
        role="combobox"
        inputmode="email"
        autocomplete="off"
        placeholder="Name or email"
        aria-autocomplete="list"
        aria-controls="contacts"
        aria-expanded="false"
      />
      <div popover="manual">
        <div role="listbox" id="contacts" aria-label="Contacts">
          <div role="option" id="nora" aria-selected="false">
            <span>Nora Bell<small>nora@booth.example</small></span>
          </div>
        </div>
      </div>
    </div>
    <div role="status" id="address-error"></div>
  </div>
</div>
```

- **State** — Keep confirmed addresses and the unfinished query with each draft. Omit the
  list when empty. Adjust spacing with `--s2g-recipient-field-gap`.
- **Suggestions** — In plain HTML, wire the popover and focus as in Combobox. Search names
  and addresses, omit selected contacts and offer a valid new address as the first option.
  Keep focus on the input. Sync `aria-expanded`, `aria-activedescendant` and `aria-selected`.
- **Keyboard and touch** — Click the input or use the arrow keys to browse. Tap an option
  or press Enter, comma or semicolon to add it. Escape dismisses suggestions. Tab leaves
  the query intact. Removing a recipient focuses a neighboring button or the input.
- **Validation** — Explain duplicates and invalid addresses in the status region. Set
  `aria-invalid` and link the error with `aria-describedby`. Keep the text for correction.

## React

```tsx
const [addresses, setAddresses] = useState<string[]>([]);
const [query, setQuery] = useState('');

<FormField label="To">
  <RecipientField
    contacts={[{ name: 'Nora Bell', email: 'nora@booth.example' }]}
    value={addresses}
    onValueChange={setAddresses}
    query={query}
    onQueryChange={setQuery}
  />
</FormField>;
```

Supply unique addresses in `value`. The ref and label target the text input. The field
calls both change handlers when adding a recipient. Use separate state setters or functional
draft updates. Localize `placeholder`, `contactsLabel`, `recipientsLabel`, `removeLabel(address)`,
`addLabel`, `duplicateMessage` and `invalidMessage`. Use `readOnly` or `disabled` to lock editing.

Submit addresses from state. For a nonempty trimmed query, `recipientIssue(query, addresses)`
returns `'invalid'` for unsupported syntax, `'duplicate'` for a case-insensitive match or
`undefined` when you can include it. The field accepts common ASCII addresses with a dotted
domain. Validate again before delivery. The [mail example](../examples/gallery/cinema-compose.tsx)
only simulates sending.
