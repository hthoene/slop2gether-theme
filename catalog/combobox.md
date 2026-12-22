# Combobox

Use this for one choice from a long list of known options. Prefer [Select](select.md) for a
short list and [SearchField](search-field.md) for free text. Load the full theme or `base.css`
and `components/combobox.css` (includes TextField and Highlight). Add FormField styles if
using the wrapper.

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
      value="London City"
      aria-describedby="airport-details"
      aria-controls="airports"
      aria-expanded="false"
    />
    <button type="button" data-clear aria-label="Clear destination airport">
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor">
        <path d="M4 4l8 8M12 4l-8 8" stroke-width="1.75" stroke-linecap="round" />
      </svg>
    </button>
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
    <small id="airport-details" dir="auto">LCY · East London</small>
    <div popover="manual" tabindex="-1">
      <div role="status">2 of 3 available</div>
      <div role="listbox" id="airports" aria-label="Destination airports">
        <div role="group" aria-labelledby="london">
          <h3 role="presentation" id="london">London</h3>
          <div role="option" id="city" aria-selected="false">
            <span>London City<small>LCY · East London</small></span>
          </div>
          <div role="option" id="gatwick" aria-disabled="true" aria-selected="false">
            London Gatwick <small aria-hidden="true">Unavailable</small>
          </div>
          <div role="option" id="heathrow" aria-selected="false">London Heathrow</div>
        </div>
      </div>
    </div>
    <input type="hidden" name="destination" value="LCY" />
  </div>
</div>
```

- Open on input, click, tap or Up/Down. Keep both `aria-expanded` values synchronized.
  By default, match the trimmed query anywhere in a local label or its keywords, ignoring
  case. Activate the first enabled match. Opening without typing activates the current choice,
  so Enter keeps it. Without a choice, Down opens at the first enabled option and Up at the last.
- Use [Highlight](highlight.md) for occurrences of the trimmed query in visible labels and
  descriptions, including loaded suggestions. Underline matches in the active row to preserve
  its text contrast. Leave keyword-only matches unmarked.
- To distinguish similar options, put the label and a short `<small>` description in one
  `<span>`. Keep both in the accessible name. Place any unavailable badge outside the span.
- Keep unavailable matches visible with `aria-disabled="true"` and a visible label. Skip them
  on arrow navigation and ignore Enter, click and tap on them. If all matches are disabled,
  leave the list open with no active option or `aria-activedescendant`.
- Optionally wrap related options in a `role="group"` labelled by its visible heading.
  Omit empty groups. Keep ungrouped options directly in the listbox. Skip headings during
  navigation and selection.
- Keep focus in the input. Up and Down wrap through results. Set `aria-activedescendant` to
  the active option ID, mark that option `aria-selected="true"` and scroll it into view.
  Preserve normal text editing and IME composition.
- Enter or tapping an option commits its value and displays its label. Escape, closing with the
  arrow or leaving the field restores the last confirmed choice. Tab continues in page order.
- Optionally place a labelled `data-clear` button between the input and toggle for an editable
  field with a confirmed choice. Close the list, clear the choice and return focus to the input.
- Put the confirmed description in a `<small>` after the toggle. Include its ID in the input’s
  `aria-describedby` only while closed. Keep any hint and error IDs in both states.
- With no matches, remove `aria-activedescendant` and show a helpful status outside the listbox.
  Enter cannot commit arbitrary text. When results return, clear the status or announce the counts.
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
        clearLabel="Clear destination airport"
        listLabel="Destination airports"
        formatResults={(total, available) => `${available} of ${total} available`}
        options={[
          { value: 'LCY', label: 'London City', description: 'LCY · East London', group: 'London' },
          { value: 'LGW', label: 'London Gatwick', group: 'London', disabled: true },
          { value: 'LHR', label: 'London Heathrow', group: 'London' },
          {
            value: 'JFK',
            label: 'New York John F. Kennedy International',
            keywords: 'NYC',
            group: 'New York',
          },
        ]}
      />
    </FormField>
  );
}
```

Use stable, unique nonempty values. Keep the confirmed value in the parent and reset it to
`''` for no selection. With `name`, a hidden input submits the confirmed value. Set `disabled`
to skip focus and submission. Use `readOnly` to prevent searches and selection changes while
keeping the input focusable and the value submitted. The ref and label target the visible
input. Localize `listLabel`, `toggleLabel` and `emptyMessage`. The wrapper accepts
`className` and `style`, including
`--s2g-combobox-height` for the maximum popup height (default `16rem`).

Set `disabled: true` on an individual option in `options` or `loadOptions` results to prevent
selection. Localize the visible “Unavailable” text with `unavailableLabel`. Disabling an
option does not clear a previously confirmed value.

Pass `formatResults(total, available)` to show a localized summary in the popup’s `role="status"`.
For local and loaded results, the total includes disabled options and excludes group headings.
The available count excludes disabled options and can be zero. Minimum length, loading, error
and empty messages take precedence. Omit the formatter to hide the counts.

Pass a localized `clearLabel` to offer a clear button for a confirmed local or loaded choice.
Tab to the button and press Enter or Space to call `onValueChange('')` and return focus to
the input. The button is absent for empty, read-only and disabled fields. Escape cancels
only the search and keeps the confirmed choice.

### Describe suggestions

Set `description` on local or loaded options to show a second line in the list. For example,
two options labelled “Portland” can show “Oregon” and “Maine” with distinct values `PDX` and
`PWM`. Screen readers announce the label and description together. After selection, the description
wraps below the input. The input keeps the label and the form submits the value.
In the default search mode, include the description in `keywords` to match it locally.

### Search local options

Set `keywords` to a string of abbreviations or synonyms separated by spaces. For example,
“nyc” finds the New York airport above. Selecting it displays its label and submits `JFK`.
The default `searchMode="phrase"` matches the entire trimmed query in a label or in its keywords.

Set `searchMode="words"` to split the query on whitespace. Each word must occur somewhere in
the same option’s group heading, label, description, keywords or visible `disabledReason`, in any
order and ignoring case. For example, “East City” finds London City above. Give a disabled airport
a reason such as “No flights on this date” to match “London flights”. [Highlight](highlight.md)
marks matching words in all visible fields. Keywords stay hidden. The fallback `unavailableLabel`
and reasons on enabled options are excluded.

Neither mode searches the submitted value. Both distinguish accents by default. Set
`ignoreAccents` to match “Malaga” with “Málaga” and highlight the original spelling.
With `loadOptions`, the component still sends the trimmed query with its accents intact.
The data source handles filtering. Only highlighting changes for loaded suggestions.

### Group suggestions

Set `group` on each related option to the same localized heading. Omit it for a flat list.
Ungrouped options (including blank headings) appear first, followed by groups in order of
first appearance. Options keep their order within each group. Groups disappear when none of their
options match.

### Load suggestions as you type

Pass `loadOptions` to search by city, airport code or other application data. The list shows
`options` on opening and when the query is blank. Include the label for any preselected value
there, or use `[]` for no initial options. The field keeps the label and description of a
loaded choice even if it is missing from the initial list.

```tsx
<Combobox
  aria-label="Destination airport"
  options={popularAirports}
  value={airport}
  onValueChange={setAirport}
  loadOptions={searchAirports}
  minQueryLength={2}
  debounceMs={300}
  loadingMessage="Searching airports…"
  emptyMessage="No airports found."
  errorMessage="Airport search failed."
  retryLabel="Retry search"
/>
```

- Supply a stable function `searchAirports(query, signal)` returning a promise of options.
  The query is trimmed. Results use the same grouping rules without local filtering. Resolve
  with `[]` for no matches and reject on failure.
- Set `minQueryLength` to a positive integer to start loading only after that many characters
  (default `1`). Count after trimming spaces. Local filtering ignores this setting.
- Below a configured minimum of two or more, show the required length in the status with
  `data-state="too-short"`. Customize the hint with `minQueryMessage`. A blank query still
  offers initial options. For shorter nonempty queries, remove all options and
  `aria-activedescendant` immediately. Keep `aria-busy="false"` until the search starts.
- Set `debounceMs` to wait for a typing pause before calling `loadOptions` (default `0` for
  immediate requests). Once the minimum is met, each edit restarts the delay. The list shows
  the loading state during the wait. Local filtering stays immediate.
- Pass the `AbortSignal` to your data source. Changing the query or loader, closing the popup
  or unmounting cancels the timer or request. Late results and errors are ignored even if the data
  source cannot cancel. See the [local simulation](../examples/gallery/Combobox.example.tsx).
- While loading, clear the options and active descendant and set `aria-busy="true"` on the
  listbox. Use the adjacent `role="status"` for loading, empty and error messages. Set
  `data-state="loading"` or `data-state="error"` on the status for the corresponding style.
  Clear the busy state on completion. Search responses never change the confirmed value.
- After a failed request, press Enter in the field or tap the retry button in the status
  outside the listbox. Keep focus and the original text in the field. Retry immediately with
  the same trimmed query and a fresh signal. Use `retryLabel` to translate “Retry”.
