# AffixField

Use a fixed prefix or suffix when part of a value is already known. Load the base,
`components/affix-field.css` (includes [TextField](text-field.md)) and
[FormField](form-field.md) styles.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-form-field">
    <label for="price">Price (EUR)</label>
    <div class="s2g-affix-field">
      <span aria-hidden="true">€</span>
      <input class="s2g-text-field" id="price" name="price" inputmode="decimal" value="24.50" />
    </div>
  </div>
</div>
```

- **Placement** — Put a span before the input, after it or on both sides. Use short text that
  can wrap on narrow screens. Override `--s2g-affix-color` locally to change the text color.
- **Accessible name** — Include the unit or currency in the visible label. Explain a fixed URL
  scheme in the label or a hint linked with `aria-describedby`. Hide the repeated symbols from
  assistive technology and keep interactive controls outside the spans.
- **Editing** — Tab focuses the input. Selection, copying, length limits and form submission
  cover only the editable text. The example submits `price=24.50`. Validate pasted values in
  the application, including any repeated prefix. For a host after `https://`, use a text input
  with `inputmode="url"` because a host alone fails native URL validation.

## React

```tsx
import { AffixField, FormField } from '@slop2gether/react';

<FormField label="Weight (kg)">
  <AffixField name="weight" inputMode="decimal" defaultValue="1.75" suffixText="kg" />
</FormField>;
```

Pass `prefixText`, `suffixText` or both. The ref, native attributes and handlers target the input.
For controlled editing, store `event.currentTarget.value` in `onChange` and pass it back as `value`.
