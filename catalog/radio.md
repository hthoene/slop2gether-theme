# Radio

Use radios for a short list of mutually exclusive choices. Use Checkbox when several answers
can apply at once.

```html
<div data-s2g-theme="daylight">
  <fieldset class="s2g-choice-group">
    <legend>File format</legend>
    <label class="s2g-choice">
      <input class="s2g-radio" type="radio" name="format" value="pdf" checked />
      PDF document
    </label>
    <label class="s2g-choice">
      <input class="s2g-radio" type="radio" name="format" value="md" />
      Markdown with separate image files
    </label>
    <label class="s2g-choice">
      <input class="s2g-radio" type="radio" name="format" value="html" />
      Web page
    </label>
  </fieldset>
</div>
```

- **Group** — Use a fieldset with a visible legend and a label for each option. Give every radio
  in the group the same nonempty name and a distinct value. Use a different name for each
  independent group in the form. The optional layout classes let text wrap beside the input.
  Override `--s2g-space-5` on the fieldset to resize all its controls.
- **Selection** — Mark at most one default with `checked`. Leave all unchecked when the user
  must choose explicitly. For a mandatory group, indicate this in the legend and add `required`
  to the radios. To let users clear a choice, offer an explicit option such as “None”.
- **Interaction** — Tab moves into and out of the group. Arrow keys move the selection between
  enabled options. Space selects the focused option. Clicking a label selects its input. Keep
  native focus and checked state without custom keyboard handlers or `aria-checked`.
- **Submission** — Only the selected, enabled radio contributes its value. Explain unavailable
  choices beside the disabled option. Use [FormGroup](form-group.md) to link hints and errors with
  `aria-describedby` and keep the selection when showing errors.

## React

```tsx
import { Radio } from '@slop2gether/react/radio';

<fieldset className="s2g-choice-group">
  <legend>File format</legend>
  <label className="s2g-choice">
    <Radio name="format" value="pdf" defaultChecked />
    PDF document
  </label>
  <label className="s2g-choice">
    <Radio name="format" value="md" />
    Markdown with separate image files
  </label>
</fieldset>;
```

For a controlled group, store one selected value. Set each radio's `checked` by comparing its
value to the selection and update the selection from `event.currentTarget.value` in `onChange`.

Pass `readOnly` to **every** radio sharing a name and indicate “read only” in the legend. The
group stays focusable and submits its selected value. Neither pointer nor keyboard interaction
changes the selection or fires `onChange`. The HTML `readonly` attribute alone cannot lock radios.
