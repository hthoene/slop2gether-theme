# Combobox

Use this for one choice from a long list of known options. Prefer [Select](select.md) for a
short list and [SearchField](search-field.md) for free text. Load the full theme or `base.css`
and `components/combobox.css` (includes TextField). Add FormField styles if using the wrapper.

## HTML

This is the closed state. The browser Popover API and application code are required for
interaction. Use unique IDs for each instance. React supplies the behavior below.

```html
<div data-s2g-theme="keynote">
  <label for="airport">Destination airport</label>
  <div class="s2g-combobox">
    <input
      id="airport"
      class="s2g-text-field"
      role="combobox"
      autocomplete="off"
      aria-autocomplete="list"
      aria-controls="airports"
      aria-expanded="false"
    />
    <button
      type="button"
      tabindex="-1"
      aria-label="Toggle options"
      aria-controls="airports"
      aria-expanded="false"
    >
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor">
        <path
          d="m3 5.5 5 5 5-5"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </button>
    <div popover="manual" tabindex="-1">
      <div role="listbox" id="airports" aria-label="Destination airports">
        <div role="option" id="city" aria-selected="false">London City</div>
        <div role="option" id="heathrow" aria-selected="false">London Heathrow</div>
      </div>
      <div role="status"></div>
    </div>
    <input type="hidden" name="destination" value="" />
  </div>
</div>
```

- Open on input, click, tap or Up/Down. Keep both `aria-expanded` values synchronized.
  Match typed text anywhere in the label, ignoring case. Highlight the first match.
- Keep focus in the input. Up and Down wrap through results. Set `aria-activedescendant` to
  the highlighted option ID, mark that option `aria-selected="true"` and scroll it into view.
  Preserve normal text editing and IME composition.
- Enter or tapping an option commits its value and displays its label. Escape, closing with the
  arrow or leaving the field restores the last confirmed choice. Tab continues in page order.
- With no matches, remove `aria-activedescendant` and show a helpful status outside the listbox.
  Enter cannot commit arbitrary text. Clear the status when results return.
- Match the popup width to the input. Allow labels to wrap and scroll the list locally. Use
  available space above the input if there is too little below.

## React

```tsx
import { useState } from 'react';
import { Combobox, FormField } from '@slop2gether/react';

export function Destination() {
  const [airport, setAirport] = useState('');
  return (
    <FormField label="Destination airport">
      <Combobox
        name="destination"
        value={airport}
        onValueChange={setAirport}
        listLabel="Destination airports"
        options={[
          { value: 'LCY', label: 'London City' },
          { value: 'LHR', label: 'London Heathrow' },
          { value: 'JFK', label: 'New York John F. Kennedy International' },
        ]}
      />
    </FormField>
  );
}
```

Use stable, unique nonempty values. Keep the confirmed value in the parent and reset it to
`''` for no selection. With `name`, a hidden input submits the confirmed value. Set `disabled`
to skip focus and submission. The ref and label target the visible input. Localize `listLabel`,
`toggleLabel` and `emptyMessage`. The wrapper accepts `className` and `style`, including
`--s2g-combobox-height` for the maximum popup height (default `16rem`).
