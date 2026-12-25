# NumberField

Use for quantities and measurements that users can type or adjust in steps. Use
[TextField](text-field.md) for numeric identifiers that must preserve leading zeros.
Load the base, `components/number-field.css` (includes AffixField, TextField and Button) and
[FormField](form-field.md) styles.

```html
<div data-s2g-theme="daylight" lang="en-US">
  <div class="s2g-form-field">
    <label for="weight">Weight (kg)</label>
    <div class="s2g-number-field">
      <div class="s2g-affix-field">
        <input
          class="s2g-text-field"
          id="weight"
          name="weight"
          type="number"
          min="0.25"
          max="20"
          step="0.25"
          value="1.75"
          aria-describedby="weight-hint"
        />
        <span aria-hidden="true">kg</span>
      </div>
      <div>
        <button
          type="button"
          class="s2g-button"
          aria-label="Decrease weight"
          aria-controls="weight"
        >
          <svg aria-hidden="true" viewBox="0 0 16 16" stroke="currentColor">
            <path d="M3 8h10" stroke-width="1.75" stroke-linecap="round" />
          </svg>
        </button>
        <button
          type="button"
          class="s2g-button"
          aria-label="Increase weight"
          aria-controls="weight"
        >
          <svg aria-hidden="true" viewBox="0 0 16 16" stroke="currentColor">
            <path d="M3 8h10M8 3v10" stroke-width="1.75" stroke-linecap="round" />
          </svg>
        </button>
      </div>
    </div>
    <div class="s2g-form-field-hint" id="weight-hint">0.25–20 kg in 0.25 kg steps</div>
  </div>
</div>
<script type="module">
  import { connectNumberField } from '@slop2gether/theme/components/number-field.mjs';

  const weight = document.getElementById('weight');
  const [less, more] = weight.closest('.s2g-number-field').querySelectorAll('button');
  const disconnect = connectNumberField(weight, less, more);
</script>
```

- **Language** — Decimals follow the closest `lang` in HTML, and `lang` or the nearest
  `LanguageProvider` in React. German shows and reads `1,75`, US English `1.75`. Browsers read native
  number inputs in their own language and can turn a typed `1,75` into 175. The field switches to a
  text input to prevent that and keeps limits, steps and arrow keys. `input.value`,
  `valueAsNumber`, `min`, `max`, `step` and submitted data stay plain numbers such as `1.75`.
  Thousands separators are accepted in the right place, so `1.750` is 1750 in German. `1.75` is not
  a German number and stays as typed with an error. As in a native number input, `value` is then
  empty. Without a language, the native input stays in place.
- **Thousands separators** — Off by default. For large values, set
  `data-s2g-number-format="grouped"` on the input or an element around it in HTML, or `grouping` in
  React. German then shows `1.250.000`, US English `1,250,000`. Focus removes the separators and
  leaves the caret at the same digit. Leaving the field puts them back. Values and submitted
  data stay plain, such as `1250000`. This needs a language, as described above. Some languages, such as
  Spanish, separate only from five digits. Leave years and other identifiers ungrouped.
- **Alignment** — Numbers stand at the end of the field with and without a unit, like a numeric
  column in [DataTable](data-table.md).
- **Step buttons** — Leave them out where single steps are of no use, such as for 1 to 50,000,000.
  Omit the button group in HTML and call `connectNumberField(input)`, or pass `steppers={false}` in
  React. Up and Down, limits and the height of the field stay the same.
- **Unit** — Use [AffixField](affix-field.md) for a short, fixed suffix. Include the unit in
  the visible label and hide the repeated suffix from assistive technology. Only the number
  is submitted (here `weight=1.75`). For a unitless count, place the input directly before
  the button group without the wrapper or span.
- **Limits** — Omit either bound if unnecessary. Use a positive `step` (default 1). Steps start
  at `min`, otherwise the HTML value attribute or zero. With `min="0"`, `max="10"` and
  `step="3"`, the last reachable value is 9. At 9, Increase is marked `aria-disabled="true"`
  and Decrease returns to 6. In HTML call
  `updateNumberField(input)` from the same module after changing values, limits, step or editability
  in script, and `disconnect()` before removal.
- **Editing** — Tab to the input and type or use Up and Down. Tab to the buttons and press
  Enter or Space. At a limit, the corresponding button stays focusable and stops stepping.
  Use `readonly` to allow copying or `disabled` to exclude the value from submission.
- **Validation** — Allow clearing unless `required`. Keep out-of-range and off-step entries
  editable. Explain corrections with a linked error and `aria-invalid`. `input.validationMessage`
  names the expected notation, or the limit or step in the language of the browser.
- **Sizing** — Keep the buttons together so they wrap below the input in narrow spaces.
  Adjust `--s2g-control-height` on FormField to resize all three controls.

A large amount without step buttons and with thousands separators:

```html
<div data-s2g-theme="daylight" lang="en-US">
  <div class="s2g-form-field">
    <label for="declared">Declared value (€)</label>
    <div class="s2g-number-field">
      <div class="s2g-affix-field">
        <input
          class="s2g-text-field"
          id="declared"
          name="declared"
          type="number"
          min="0"
          max="50000000"
          value="1250000"
          data-s2g-number-format="grouped"
        />
        <span aria-hidden="true">€</span>
      </div>
    </div>
  </div>
</div>
<script type="module">
  import { connectNumberField } from '@slop2gether/theme/components/number-field.mjs';

  const disconnect = connectNumberField(document.getElementById('declared'));
</script>
```

## React

```tsx
import { FormField, NumberField } from '@slop2gether/react';

export function Weight() {
  return (
    <FormField label="Weight (kg)" hint="0.25–20 kg in 0.25 kg steps">
      <NumberField
        name="weight"
        unit="kg"
        defaultValue={1.75}
        min={0.25}
        max={20}
        step={0.25}
        decreaseLabel="Decrease weight"
        increaseLabel="Increase weight"
      />
    </FormField>
  );
}
```

For a large amount, leave out the buttons and separate thousands. Take the language from
`LanguageProvider` or `lang`:

```tsx
import { FormField, NumberField } from '@slop2gether/react';

export function DeclaredValue() {
  return (
    <FormField label="Declared value (€)" hint="Up to 50,000,000 €">
      <NumberField
        name="value"
        lang="en-US"
        unit="€"
        grouping
        steppers={false}
        defaultValue={1250000}
        min={0}
        max={50000000}
      />
    </FormField>
  );
}
```

Pass `unit` to display a fixed suffix. The ref and native attributes target the input.
Set `aria-disabled={true}` or `aria-disabled="true"` to make the input read-only and disable
both step buttons. The input stays focusable and its value is submitted with the form.

For controlled editing, pass `value` and store
`event.currentTarget.value` in `onChange`, including the empty string. Button steps also trigger
`onChange`. Localize `decreaseLabel` and `increaseLabel` (defaults “Decrease” and “Increase”) and
include the field name when multiple number fields appear together.
