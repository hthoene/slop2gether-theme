# ColorField

Choose an opaque RGB color by swatch or hex code. Load the base and
`components/color-field.css`, which includes FormField and TextField styles.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-form-field s2g-color-field">
    <label id="calendar-label" for="calendar-hex">Calendar color</label>
    <div class="s2g-color-inputs">
      <input
        class="s2g-text-field"
        type="color"
        aria-label="Choose color"
        aria-describedby="calendar-label"
        value="#168a73"
      />
      <input
        class="s2g-text-field"
        id="calendar-hex"
        name="color"
        type="text"
        dir="ltr"
        spellcheck="false"
        required
        pattern="#[0-9a-fA-F]{6}"
        aria-describedby="calendar-message"
        value="#168A73"
      />
    </div>
    <div id="calendar-message" class="s2g-form-field-hint" aria-live="polite">
      Pick a color or type #RRGGBB.
    </div>
  </div>
</div>
```

- Tab to the swatch and use the browser's color picker, or Tab again to type a value.
  Only the text field submits a value. Give each instance unique IDs.
- In plain HTML, handle both `input` events. Copy a picked color to the text field. Update the
  swatch only for a complete match, preserving typed case, focus and incomplete edits.
- Flag malformed input immediately and unfinished input on blur or `invalid`. Set
  `aria-invalid="true"` on the text field and switch the live message to `s2g-form-field-error`
  with “Use # followed by six digits (0–9, A–F).” Restore the hint and remove the attribute
  when corrected. The required pattern blocks invalid submissions.
- Adjust `--s2g-color-picker-width` and `--s2g-color-field-gap` on the wrapper. The fields
  wrap when space is tight. Disable both inputs together for an unavailable color.

## React

```tsx
import { useState } from 'react';
import { ColorField } from '@slop2gether/react';

export function CalendarColor() {
  const [color, setColor] = useState('#168A73');

  return <ColorField label="Calendar color" name="color" value={color} onValueChange={setColor} />;
}
```

Supply a valid `#RRGGBB` value. Only complete six-digit values reach `onValueChange`.
The field keeps unfinished text until corrected, replaced by a picker choice or reset by a
different `value`. Keep the field mounted to preserve unfinished edits across views.
Localize `pickerLabel`, `hint` and `formatError` alongside `label`. The ref, `id`, `name` and focus
handlers target the hex input. Both controls respect `form` and `disabled`. With `readOnly`,
the text can still be copied and the picker is disabled. Apply `className` and `style` to
customize the wrapper.
