# FormGroup

Use a fieldset when several controls answer one question or share instructions. Use
[FormField](form-field.md) for a single text input or select. Load `components/form-group.css`
alongside the base and each control's CSS.

```html
<div data-s2g-theme="daylight">
  <fieldset class="s2g-form-group" aria-describedby="topics-hint topics-error" aria-invalid="true">
    <legend>Topics (required)</legend>
    <div class="s2g-form-field-hint" id="topics-hint">Choose one or more topics.</div>
    <label class="s2g-choice">
      <input class="s2g-checkbox" type="checkbox" name="topics" value="releases" />
      Product releases
    </label>
    <label class="s2g-choice">
      <input class="s2g-checkbox" type="checkbox" name="topics" value="events" />
      Community events
    </label>
    <div class="s2g-form-field-error" id="topics-error">Select a topic to receive the digest.</div>
  </fieldset>
</div>
```

- **Names** — Put a short, visible legend first. Label each control separately. Use distinct
  values and a shared name within a set of choices. Give independent radio sets different names.
- **Validation** — Start without an error. Add a hint or error with a unique ID and include
  only existing IDs in the fieldset's `aria-describedby`. Remove the error, its ID reference and
  `aria-invalid` together after correction. Keep selections intact. After a failed submission,
  focus the first enabled control in the invalid group once the message is visible.
- **Multiple errors** — Use one `ul.s2g-form-field-error` with the error ID and one `li` per
  message. Remove each message as the user corrects the selection.
- **Selection** — Use [Radio](radio.md) for one answer and [Checkbox](checkbox.md) for multiple.
  Indicate required groups in the legend. Use native `required` for radios. For a minimum number
  of checked options, validate `formData.getAll('topics').length` in the app. Setting `required`
  on each checkbox would require all of them.
- **Keyboard** — Tab visits enabled checkboxes and enters or leaves a radio set. Space selects
  a radio or toggles a checkbox. Arrow keys change the selected radio. Keep the legend free of
  controls so `disabled` on the fieldset disables all inputs and excludes them from submission.
- **Layout** — Labels, hints and errors wrap. Adjust `--s2g-space-1` on the group to change spacing.

## React

```tsx
import { FormGroup, Radio } from '@slop2gether/react';

export function Digest({ error }: { error?: string | readonly string[] }) {
  return (
    <FormGroup legend="Email digest (required)" hint="Choose a delivery schedule." error={error}>
      <label className="s2g-choice">
        <Radio name="digest" value="daily" required />
        Daily
      </label>
      <label className="s2g-choice">
        <Radio name="digest" value="weekly" required />
        Weekly
      </label>
    </FormGroup>
  );
}
```

FormGroup forwards its ref, handlers and native attributes to the fieldset. It appends generated
hint and error IDs to any existing descriptions and sets `aria-invalid` while errors remain.
Pass a string or an array of strings to `error`. One message appears as plain text, multiple
messages appear as a list and an empty array clears the error.
Children retain their own IDs, labels, descriptions and validation state.
