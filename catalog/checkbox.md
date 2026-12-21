# Checkbox

Use a checkbox for one independent choice or several options that can be combined. Use Radio for
mutually exclusive options and Switch for a setting that takes effect immediately.

```html
<div data-s2g-theme="keynote">
  <fieldset class="s2g-choice-group">
    <legend>Include in export</legend>
    <label class="s2g-choice">
      <input class="s2g-checkbox" type="checkbox" name="include" value="notes" checked />
      Meeting notes
    </label>
    <label class="s2g-choice">
      <input class="s2g-checkbox" type="checkbox" name="include" value="tasks" />
      Open tasks and their due dates
    </label>
    <label class="s2g-choice">
      <input class="s2g-checkbox" type="checkbox" name="include" value="files" />
      Original attachments from all contributors
    </label>
  </fieldset>
</div>
```

- **Label** — Wrap each input and its visible text in a label. For a single choice, omit the
  fieldset and legend. The optional layout classes keep labels clickable and let long text wrap
  beside the input. Override `--s2g-space-5` on a label to resize its control.
- **Interaction** — Tab visits each enabled checkbox. Space or clicking its label toggles it.
  Use `checked` for the initial selection. Let the input expose its state. Avoid a separate
  `aria-checked` or a second click handler on the label.
- **Submission** — Give related inputs a shared name and distinct values. Read all checked values
  with `formData.getAll('include')`. Unchecked and disabled inputs are omitted. Use `required`
  for a mandatory checkbox. To require at least one of several, validate the group in the app
  and use [FormGroup](form-group.md) to associate a shared hint and error.
- **Select all** — For a parent checkbox, set the input's `indeterminate` DOM property when only
  some children are selected. Recompute it and `checked` when the selection changes. The mixed
  state affects presentation and accessibility. Only `checked` determines submission.

## React

```tsx
import { Checkbox } from '@slop2gether/react/checkbox';

<label className="s2g-choice">
  <Checkbox name="include" value="notes" defaultChecked />
  Meeting notes
</label>;
```

For controlled state, pass `checked` and update it from `event.currentTarget.checked` in
`onChange`. The forwarded ref still points to the native input.

Pass `readOnly` to keep the checkbox focusable and preserve its checked and mixed states without
firing `onChange`. Checked values still submit. Apply it to both the parent and its options to
lock a group. The HTML `readonly` attribute alone does not prevent checkbox activation.

For **Select all**, derive both `checked` and `indeterminate` from the selected options.
Set `indeterminate` to true only for a partial selection. Activating the mixed checkbox selects
everything. Activating it again clears the group. Give only the individual options a form name.

```tsx
import { useState } from 'react';
import { Checkbox } from '@slop2gether/react/checkbox';

const options = ['Notes', 'Tasks', 'Attachments'];

function ExportOptions() {
  const [selected, setSelected] = useState(['Notes']);
  const all = selected.length === options.length;

  return (
    <fieldset className="s2g-choice-group">
      <legend>Include in export</legend>
      <label className="s2g-choice">
        <Checkbox
          checked={all}
          indeterminate={selected.length > 0 && !all}
          onChange={(event) => setSelected(event.currentTarget.checked ? options : [])}
        />
        Select all
      </label>
      {options.map((option) => (
        <label key={option} className="s2g-choice">
          <Checkbox
            name="include"
            value={option}
            checked={selected.includes(option)}
            onChange={(event) =>
              setSelected(
                event.currentTarget.checked
                  ? [...selected, option]
                  : selected.filter((item) => item !== option),
              )
            }
          />
          {option}
        </label>
      ))}
    </fieldset>
  );
}
```
