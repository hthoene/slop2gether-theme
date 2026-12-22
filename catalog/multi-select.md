# MultiSelect

Search a long list and add one choice at a time. Use [Combobox](combobox.md) for a single
choice or [Checkbox](checkbox.md) for a few visible choices. Load the full theme or
`base.css` and `components/multi-select.css`, which includes Combobox and ActiveFilters.

## HTML

The search field offers only unselected options. Keep selected values in a separate list.
Here, Accessibility is required and Typography is optional. Implement the popup with the
[Combobox keyboard and positioning rules](combobox.md#html) and the Popover API.

```html
<div data-s2g-theme="keynote">
  <label for="topic">Workshop topics</label>
  <fieldset class="s2g-multi-select">
    <div class="s2g-combobox">
      <input
        id="topic"
        class="s2g-text-field"
        role="combobox"
        autocomplete="off"
        aria-autocomplete="list"
        aria-controls="topics"
        aria-describedby="topic-count"
        aria-expanded="false"
        placeholder="Search topics"
      />
      <button
        type="button"
        tabindex="-1"
        aria-label="Toggle options"
        aria-controls="topics"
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
        <div role="status">2 of 3 available</div>
        <div role="listbox" id="topics" aria-label="Workshop topics">
          <div role="group" aria-labelledby="visual">
            <h3 role="presentation" id="visual">Visual design</h3>
            <div role="option" id="color" aria-selected="false">
              <span>Color theory<small>Beginner workshop</small></span>
            </div>
          </div>
          <div role="group" aria-labelledby="interaction">
            <h3 role="presentation" id="interaction">Interaction</h3>
            <div role="option" id="animation" aria-disabled="true" aria-selected="false">
              Animation <small aria-hidden="true">Full</small>
            </div>
            <div role="option" id="motion" aria-selected="false">Motion design</div>
          </div>
        </div>
      </div>
    </div>
    <div aria-live="polite">
      <ul class="s2g-active-filters" role="list" aria-label="Selected topics">
        <li>
          <span data-fixed>
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
            >
              <rect x="3" y="7" width="10" height="7" rx="1.5" />
              <path d="M5 7V5a3 3 0 0 1 6 0v2" />
            </svg>
            <span>Required: Accessibility</span>
          </span>
        </li>
        <li>
          <button type="button" aria-label="Remove Typography">
            <span>Typography</span>
            <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor">
              <path d="M4 4l8 8M12 4l-8 8" stroke-width="1.75" stroke-linecap="round" />
            </svg>
          </button>
        </li>
        <li>
          <button type="button" data-clear-all>Clear optional topics</button>
        </li>
      </ul>
    </div>
    <div id="topic-count" role="status" dir="auto">2 of 3 selected</div>
    <input type="hidden" name="topics" value="a11y" />
    <input type="hidden" name="topics" value="type" />
  </fieldset>
</div>
```

- Type to filter and use Up or Down to move through matches. Enter or a click adds the
  active or clicked option once. Close the popup, clear the query and keep input focus.
  Escape and blur discard only the query. Distinguish no matches from all options selected.
- Mark required choices with `data-fixed` text and a lock as in [ActiveFilters](active-filters.md).
  Tab visits only removable choices. Click, Space or Enter removes one and makes it available
  again. Focus the next removable choice, the previous one at the end or the search field
  after the last optional choice is removed. Omit an empty list.
- For long lists, use the [ActiveFilters toggle](active-filters.md) to collapse extra
  chips. Keep all selected values in hidden inputs and out of the suggestions.
- Optionally append a `data-clear-all` button while any choice is removable. Clear only optional
  choices and their hidden inputs, then return focus to the search field.
- At a selection limit, close the popup, stop loading suggestions, make the search input
  read-only and disable the toggle. Keep removal buttons available. Link a visible
  `role="status"` message directly inside the fieldset to the input with `aria-describedby`.
  Restore search when the selection count drops below the limit.
- For read-only review, set `readonly` on the search input, close the popup and disable its
  toggle. Replace optional removal buttons with [read-only labels](active-filters.md) and omit
  the clear button. Keep the disclosure button and hidden inputs enabled.
- Submit one hidden input per selection using the same name. Leave the search input unnamed.
  Disable the fieldset to prevent changes and exclude the values from submission.

## React

```tsx
import { useState } from 'react';
import { FormField, MultiSelect } from '@slop2gether/react';

export function Topics() {
  const [selected, setSelected] = useState(['a11y', 'type']);
  return (
    <FormField label="Workshop topics">
      <MultiSelect
        options={[
          { value: 'a11y', label: 'Accessibility' },
          { value: 'type', label: 'Typography', group: 'Visual design' },
          {
            value: 'color',
            label: 'Color theory',
            description: 'Beginner workshop',
            group: 'Visual design',
          },
          { value: 'animation', label: 'Animation', group: 'Interaction', disabled: true },
          { value: 'motion', label: 'Motion design', group: 'Interaction' },
          { value: 'viz', label: 'Data visualization', keywords: 'charts graphs' },
        ]}
        fixedValues={['a11y']}
        maxSelections={3}
        selectionCount
        maxVisible={2}
        name="topics"
        value={selected}
        onValueChange={setSelected}
        placeholder="Search topics"
        listLabel="Workshop topics"
        formatResults={(total, available) => `${available} of ${total} available`}
        unavailableLabel="Full"
        selectedLabel="Selected topics"
        clearAllLabel="Clear optional topics"
      />
    </FormField>
  );
}
```

For local filtering, pass the complete list with unique, nonempty option values. Keep `value`
in selection order without duplicates. Read values with `formData.getAll('topics')`.
Add FormField styles if using the wrapper.

Include required IDs in both `value` and `fixedValues`. Only IDs in `value` are selected.
Fixed choices count toward `maxSelections`, stay in the form and have no remove button.
Localize the visible “Required” text with `fixedLabel={(label) => ...}`.

Pass a localized `clearAllLabel` to show a button while any choice is removable. Activating
it calls `onValueChange` once with the fixed IDs in selection order (an empty array if none
are fixed) and returns focus to the search field. You can immediately search for the removed
choices again, including loaded options. Omit the label to offer individual removal only.

Use [option descriptions](combobox.md#describe-suggestions) to distinguish suggestions with
the same label by city or team. Each chip includes the description in parentheses, for example
“Maya Patel (Bristol)”. Both `removeLabel` and `fixedLabel` receive that full text.
The form submits only the unique value.

Add [local search keywords](combobox.md#search-local-options) to an option to match alternative
names. Typing “charts” or “graphs” finds “Data visualization” above. Selecting it adds a chip
with that label and submits `viz`. As in [Combobox](combobox.md#html), matching text is highlighted
in suggestion labels and descriptions. Selected options stay hidden until removed.

Set `searchMode="words"` to match all words in any order across a single unselected option’s
group, label, description, keywords and visible `disabledReason`. For example, “beginner visual
color” finds Color theory above and highlights all three words. A disabled workshop with the
reason “Workshop full” also highlights “full” when it matches. This mode only affects local
suggestions.

Both local search modes distinguish accents by default. Set `ignoreAccents` to find “Résumé”
with “resume” and highlight the original spelling. For `loadOptions`, this affects only
highlighting. The data source receives the same query and controls which options match.

Set `group` on initial or loaded options to [group suggestions](combobox.md#group-suggestions).
Only groups with matching, unselected options appear. Arrow keys skip headings and disabled
options. Set `disabled: true` to keep a suggestion visible while preventing selection. Customize
its “Unavailable” text with `unavailableLabel`. A selected item stays removable unless fixed.

Use `formatResults(total, available)` to announce how many matching suggestions are selectable.
Both counts exclude selected options for local and loaded searches. Only the total includes
disabled suggestions. Use `selectionCount` separately to count selected choices.

The ref, label and field descriptions target the search input. Localize `selectedLabel`,
`removeLabel={(label) => ...}` and `allSelectedMessage` alongside the Combobox labels and
`emptyMessage`. Apply `className` and `style` to the fieldset. Adjust `--s2g-multi-select-gap`
between search and selections, `--s2g-active-filters-gap` between items and
`--s2g-combobox-height` for the popup.

### Collapse selected options

Set `maxVisible` to a positive integer to show the first few choices in selection order,
including fixed choices. Omit it to show every chip. When more choices are selected, use
`moreLabel(count)` to translate “Show 3 more options” and `collapseLabel` for “Show fewer options”.
Hidden choices still count toward `maxSelections` and submit with the form. Clearing removes
all optional choices, including hidden ones, and keeps every fixed choice.

### Review a selection

Set `readOnly` to keep the input focusable and submit every selected ID, including collapsed
choices. Users can expand the list but cannot search, add, remove or clear choices. Only
`fixedValues` show the required label. Localize the “Read only” placeholder with `readOnlyLabel`.
The optional count stays visible and the limit message is hidden. Switching back restores
editing for the same selection. Use `disabled` to exclude the field from submission.

### Limit selections

Pass a nonnegative integer as `maxSelections` to cap both local and loaded choices. Omit it
for unlimited selections. At the limit the input shows the count, keeps focus and stops
accepting searches. Tab to an optional choice and press Space to remove it. Customize `limitMessage`
to explain how to make room in the user's language. Keep any existing choices when lowering
the limit. They stay selected and submit until removed.

Enable `selectionCount` to show “2 selected” without a limit or “2 of 3 selected” with
`maxSelections`. The count includes required, collapsed and remotely loaded choices. It shares
the live status with the limit message and preserves existing field descriptions.

Use `unlimitedCountLabel={(count) => ...}` to translate the unlimited count.
A `selectionCount={(count, limit) => ...}` formatter runs only with a numeric limit.
If you switch the limit off, provide both formatters to keep the count visible.

### Load suggestions as you type

Use the [Combobox loading and status rules](combobox.md#load-suggestions-as-you-type).
Pass a stable `loadOptions(query, signal)` function that returns a promise of options. Forward
the abort signal to your data source. Only the current search can update the suggestions.

```tsx
<MultiSelect
  aria-label="Workshop topics"
  options={popularTopics}
  loadOptions={searchTopics}
  minQueryLength={3}
  debounceMs={300}
  value={selected}
  onValueChange={setSelected}
  loadingMessage="Searching topics…"
  emptyMessage="No more matches. Try another topic."
  errorMessage="Topic search failed."
  retryLabel="Retry search"
/>
```

- Supply initial suggestions and labels for preselected IDs in `options`. A blank query shows
  the remaining initial suggestions. Use `[]` to start without suggestions.
- Set `minQueryLength` to wait for a minimum number of characters after trimming (default `1`).
  Typing “de” shows a hint. Customize it with `minQueryMessage`.
- Set `debounceMs` to delay external requests (default `0`). Here, typing “design” without
  pausing sends a single request after 300 ms of inactivity. Deleting back to “de” cancels
  the timer or request and clears suggestions while keeping selections. Local filtering
  ignores both settings.
- After a failure, press Enter or tap the button labelled by `retryLabel` to repeat the
  same search immediately. Focus stays in the field and the selected chips remain in place.
- MultiSelect hides selected IDs from both lists and keeps their labels, descriptions and
  submitted values through loading, new results, empty searches and errors. Removing a choice
  makes it eligible again.
- Use `emptyMessage` when no unselected matches remain. Reserve `allSelectedMessage` for a
  complete static list. See the [interactive example](../examples/gallery/MultiSelect.example.tsx).
