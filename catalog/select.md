# Select

Use a compact dropdown to choose from a predefined list. For a few choices that
should all be visible, use [Radio](radio.md). This example shows a missing selection after submission.

Use [FormField](form-field.md) for the label and messages. Include its CSS with the control styles.
Connect the select after inserting it. CSS styles the native picker where supported. The helper
provides a themed listbox in other browsers and uses system colors in forced colors mode.

```html
<div data-s2g-theme="keynote">
  <div class="s2g-form-field">
    <label for="audience">Audience (required)</label>
    <select
      class="s2g-select"
      id="audience"
      name="audience"
      required
      aria-invalid="true"
      aria-describedby="audience-hint audience-error"
    >
      <option value="">Choose an audience</option>
      <option value="team">Team only</option>
      <option value="guests" disabled data-disabled-reason="Invite a guest first.">
        Invited guests
      </option>
      <option value="everyone">Everyone</option>
    </select>
    <div class="s2g-form-field-hint" id="audience-hint">
      This controls who can read the summary.
    </div>
    <div class="s2g-form-field-error" id="audience-error">Choose who can read the summary.</div>
  </div>
</div>
<script type="module">
  import { connectSelect } from '@slop2gether/theme/components/select.mjs';

  const picker = connectSelect(document.querySelector('#audience'));
</script>
```

- **Selection** — Match the visible label to a unique ID. Give each option a stable value.
  An empty first value keeps the required dropdown invalid until the user chooses. Disabled controls
  skip focus and submission. Multiple and multi-row selects stay native.
- **Unavailable options** — In HTML and React, set `data-disabled-reason` on an option disabled
  directly or by its `optgroup`. Supply a short, localized explanation. The helper uses the themed
  listbox to show it below the label and expose it as the option's accessible description.
  The closed field keeps the option label. Enabled options ignore the attribute.
- **Read only** — For a single-row dropdown, set `aria-readonly="true"` on the select and call
  `picker.update()`. The helper closes any open list without committing the highlighted option.
  The selection stays focusable and the named select still submits its value. Remove the attribute
  and update again to allow changes. The attribute alone cannot prevent edits without the helper.
- **Interaction** — Click, tap or press Space to open. Use arrow keys, Home, End or type a prefix.
  In the fallback list, Enter or Space commits the focused option. Escape or Tab dismisses without
  committing. The checkmark stays on the current choice until you commit.
- **Prefix search** — Pass `{ ignoreAccents: true }` as the second argument to `connectSelect`
  or set `ignoreAccents` on React's `Select`. This uses the themed listbox even in browsers with
  native picker styling. Type `mal` to reach “Málaga”. Matching ignores accents in both the
  prefix and the option label. It skips disabled options and keeps labels and form values intact.
  Typing selects immediately when closed and only moves focus when open. Repeat a letter to cycle
  through matching options. Omit the option for the usual browser or fallback behavior.
- **Updates** — Call `picker.update()` after changing values, labels or options in code and
  `picker.disconnect()` before removing the select. Keep the helper loaded for single-row dropdowns.
  Without JavaScript, browsers without picker styling can only provide their platform menu.
- **Validation** — Start with the hint alone. After failure, preserve other entries and explain
  what to select. Once valid, remove the error, its description ID and `aria-invalid`.
- **Layout** — Let labels and messages wrap. A closed dropdown can truncate long text.
  Put distinguishing words first and keep longer explanations in the associated hint.

## React

```tsx
import { FormField, Select } from '@slop2gether/react';

<FormField label="Audience (required)" hint="This controls who can read the summary.">
  <Select name="audience" defaultValue="" required>
    <option value="">Choose an audience</option>
    <option value="team">Team only</option>
    <option value="guests" disabled data-disabled-reason="Invite a guest first.">
      Invited guests
    </option>
    <option value="everyone">Everyone</option>
  </Select>
</FormField>;
```

React connects and updates the picker automatically. The ref and change events target the select.
Set `defaultValue` on the select for an initial choice or pass `value` with `onChange` for a
controlled selection. Set `readOnly` to lock a single-row selection and keep its form value.
Pass a validation message to FormField via `error`.
