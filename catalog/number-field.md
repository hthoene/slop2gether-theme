# NumberField

Use for quantities and measurements that users can type or adjust in steps. Use
[TextField](text-field.md) for numeric identifiers that must preserve leading zeros.
Load the base, `components/number-field.css` (includes AffixField, TextField and Button) and
[FormField](form-field.md) styles.

```html
<div data-s2g-theme="daylight">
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
<script>
  const weight = document.getElementById('weight');
  const [less, more] = weight.closest('.s2g-number-field').querySelectorAll('button');

  function canStep(direction) {
    const probe = weight.cloneNode();
    probe[direction]();
    if (weight.value === '') return probe.value !== '';
    return direction === 'stepUp'
      ? probe.valueAsNumber > weight.valueAsNumber
      : probe.valueAsNumber < weight.valueAsNumber;
  }

  function sync() {
    less.disabled = more.disabled = weight.readOnly || weight.disabled;
    less.ariaDisabled = String(!canStep('stepDown'));
    more.ariaDisabled = String(!canStep('stepUp'));
  }

  function adjust(button, direction) {
    if (button.ariaDisabled === 'true') return;
    const previous = weight.value;
    weight[direction]();
    if (previous !== weight.value) weight.dispatchEvent(new Event('input', { bubbles: true }));
  }

  less.addEventListener('click', () => adjust(less, 'stepDown'));
  more.addEventListener('click', () => adjust(more, 'stepUp'));
  weight.addEventListener('input', sync);
  weight.form?.addEventListener('reset', () => setTimeout(sync, 0));
  sync();
</script>
```

- **Unit** — Use [AffixField](affix-field.md) for a short, fixed suffix. Include the unit in
  the visible label and hide the repeated suffix from assistive technology. Only the number
  is submitted (here `weight=1.75`). For a unitless count, place the input directly before
  the button group without the wrapper or span.
- **Limits** — Omit either bound if unnecessary. Use a positive `step` (default 1). Steps start
  at `min`, otherwise the HTML value attribute or zero. With `min="0"`, `max="10"` and
  `step="3"`, the last reachable value is 9. At 9, Increase is marked `aria-disabled="true"`
  and Decrease returns to 6. Call `sync()` after changing values, limits, step or editability in script.
- **Editing** — Tab to the input and type or use Up and Down. Tab to the buttons and press
  Enter or Space. At a limit, the corresponding button stays focusable and stops stepping.
  Use `readonly` to allow copying or `disabled` to exclude the value from submission.
- **Validation** — Allow clearing unless `required`. Keep out-of-range and off-step entries
  editable. Explain corrections with a linked error and `aria-invalid`.
- **Sizing** — Keep the buttons together so they wrap below the input in narrow spaces.
  Adjust `--s2g-control-height` on FormField to resize all three controls.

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

Pass `unit` to display a fixed suffix. The ref and native attributes target the input.
Set `aria-disabled={true}` or `aria-disabled="true"` to make the input read-only and disable
both step buttons. The input stays focusable and its value is submitted with the form.

For controlled editing, pass `value` and store
`event.currentTarget.value` in `onChange`, including the empty string. Button steps also trigger
`onChange`. Localize `decreaseLabel` and `increaseLabel` (defaults “Decrease” and “Increase”) and
include the field name when multiple number fields appear together.
