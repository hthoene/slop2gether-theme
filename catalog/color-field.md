# ColorField

Choose a named color, adjust RGB channels in a themed [Popover](popover.md) or type a hex code.
Try the [interactive form](../examples/gallery/ColorField.example.tsx). Load the theme or combine
the base and `components/color-field.css`, which includes FormField, TextField, Popover and Slider.

## HTML

```html
<div data-s2g-theme="daylight">
  <div class="s2g-form-field s2g-color-field" id="calendar-color" data-s2g-popover-anchor>
    <label id="calendar-label" for="calendar-hex">Calendar color</label>
    <div class="s2g-color-inputs">
      <button
        type="button"
        class="s2g-button s2g-color-trigger"
        id="calendar-trigger"
        aria-label="Choose color"
        aria-describedby="calendar-label"
        popovertarget="calendar-picker"
      >
        <span class="s2g-color-swatch"></span>
      </button>
      <div
        class="s2g-popover"
        id="calendar-picker"
        popover="auto"
        role="group"
        aria-labelledby="calendar-trigger"
      >
        <div class="s2g-color-palette">
          <button type="button" class="s2g-button" value="#12665F" aria-pressed="false">
            <span class="s2g-color-swatch" style="background-color: #12665f"></span>
            Teal
            <span aria-hidden="true">✓</span>
          </button>
          <button type="button" class="s2g-button" value="#8E3044" aria-pressed="true">
            <span class="s2g-color-swatch" style="background-color: #8e3044"></span>
            Bordeaux
            <span aria-hidden="true">✓</span>
          </button>
        </div>
        <label class="s2g-slider">
          <span>Red</span><span aria-hidden="true"></span>
          <input type="range" max="255" />
        </label>
        <label class="s2g-slider">
          <span>Green</span><span aria-hidden="true"></span>
          <input type="range" max="255" />
        </label>
        <label class="s2g-slider">
          <span>Blue</span><span aria-hidden="true"></span>
          <input type="range" max="255" />
        </label>
        <div class="s2g-color-preview">
          <span class="s2g-color-swatch"></span>
          <code dir="ltr"></code>
          <button
            type="button"
            class="s2g-button"
            data-variant="primary"
            popovertarget="calendar-picker"
            popovertargetaction="hide"
          >
            Done
          </button>
        </div>
      </div>
      <input
        class="s2g-text-field"
        id="calendar-hex"
        name="color"
        type="text"
        dir="ltr"
        spellcheck="false"
        required
        pattern="#[0-9a-fA-F]{3}([0-9a-fA-F]{3})?"
        aria-describedby="calendar-message"
        value="#8E3044"
      />
    </div>
    <div id="calendar-message" class="s2g-form-field-hint" aria-live="polite">
      Pick a color or type #RGB or #RRGGBB.
    </div>
  </div>
</div>
<script type="module">
  import { connectPopover } from '@slop2gether/theme/components/popover.mjs';

  const field = document.querySelector('#calendar-color');
  const hex = field.querySelector('#calendar-hex');
  const panel = field.querySelector('#calendar-picker');
  const disconnect = connectPopover(field.querySelector('#calendar-trigger'), panel);
  const presets = panel.querySelectorAll('.s2g-color-palette button');
  const sliders = [...panel.querySelectorAll('input')];
  const message = field.querySelector('#calendar-message');
  const hint = message.textContent;

  function update(validate = false) {
    const valid = hex.validity.valid;
    const error = !valid && (validate || !/^(#[0-9a-f]{0,5})?$/i.test(hex.value));
    hex.setAttribute('aria-invalid', String(error));
    message.className = error ? 's2g-form-field-error' : 's2g-form-field-hint';
    const text = error ? 'Use # followed by three or six digits (0–9, A–F).' : hint;
    // Setting the same text again would announce it again.
    if (message.textContent !== text) message.textContent = text;
    if (!valid || hex.value.length !== 7) return;

    const color = hex.value;
    panel.querySelector('code').textContent = color;
    field.querySelector('.s2g-color-trigger .s2g-color-swatch').style.backgroundColor = color;
    panel.querySelector('.s2g-color-preview .s2g-color-swatch').style.backgroundColor = color;
    for (const preset of presets) {
      preset.setAttribute(
        'aria-pressed',
        String(preset.value.toLowerCase() === color.toLowerCase()),
      );
    }
    sliders.forEach((slider, index) => {
      const start = 1 + index * 2;
      const before = color.slice(0, start);
      const after = color.slice(start + 2);
      slider.valueAsNumber = parseInt(color.slice(start, start + 2), 16);
      slider.previousElementSibling.textContent = slider.value;
      slider.style.setProperty('--s2g-color-start', before + '00' + after);
      slider.style.setProperty('--s2g-color-end', before + 'ff' + after);
    });
  }

  function choose(color) {
    hex.value = color;
    hex.dispatchEvent(new Event('input', { bubbles: true }));
  }

  for (const preset of presets) {
    preset.addEventListener('click', () => choose(preset.value));
  }
  panel.addEventListener('input', () => {
    choose('#' + sliders.map((s) => s.valueAsNumber.toString(16).padStart(2, '0')).join(''));
  });
  function finish() {
    if (hex.disabled || hex.readOnly) return;
    if (/^#[0-9a-f]{3}$/i.test(hex.value)) {
      choose(hex.value.replace(/[0-9a-f]/gi, '$&$&'));
    } else {
      update(true);
    }
  }

  hex.addEventListener('input', () => update());
  hex.addEventListener('blur', finish);
  hex.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.isComposing && !event.defaultPrevented) finish();
  });
  hex.form?.addEventListener('submit', finish, true);
  hex.addEventListener('invalid', () => update(true));
  update();
</script>
```

Use unique IDs and call `disconnect()` before removing the field. Only the hex input has a
`name`. Its required pattern blocks invalid submissions. Disable the trigger, presets and sliders for a
read-only field, and disable the text input too for an unavailable field.

## React

```tsx
import { useState } from 'react';
import { ColorField } from '@slop2gether/react';

export function CalendarColor() {
  const [color, setColor] = useState('#8E3044');

  return (
    <ColorField
      label="Calendar color"
      name="color"
      palette={[
        { label: 'Teal', value: '#12665F' },
        { label: 'Bordeaux', value: '#8E3044' },
      ]}
      value={color}
      onValueChange={setColor}
    />
  );
}
```

Supply a valid `#RRGGBB` value. Only complete six-digit values reach `onValueChange`.
Pass an optional `palette` of localized labels and unique `#RRGGBB` values. Invalid values are
ignored. Omit the palette (the `.s2g-color-palette` block in HTML) to show just the RGB controls.
Keep the field mounted to preserve unfinished edits across views. Localize `pickerLabel`,
`channelLabels` (red, green, blue in order), `doneLabel`, `hint` and `formatError` alongside `label`.
The ref, `id`, `name` and focus handlers target the hex input. The controls respect `form` and
`disabled`. With `readOnly`, the text can still be copied and the picker is disabled.
Set `aria-disabled` to `true` or `"true"` to keep the hex input and swatch focusable while
blocking edits, including presets and RGB sliders in an open picker. The hex text remains
selectable, copyable and included in form submissions.
Apply `className` and `style` to customize the wrapper.

## Interaction

- Click, tap or press Enter or Space on the swatch. Tab to a preset and press Enter or
  Space to apply it. A check mark and `aria-pressed` identify the last complete color when it
  matches a preset, ignoring letter case.
- Tab to each channel and use arrow keys for single steps or Home and End for 0 and 255.
  Drag or tap a track to change the color.
- Changes apply immediately. Done, Escape and clicking or tapping outside close the picker
  without submitting the form. Opening and closing alone preserves unfinished hex input.
- Type or paste `#RGB` and press Enter, leave the field or submit the form to expand it to
  `#RRGGBB` (for example, `#abc` becomes `#aabbcc`). Keep typing to enter six digits instead.
  The preview keeps the last complete color until expansion or the sixth digit. Letter case is preserved.
- Choosing a preset, moving a slider or supplying a different React `value` replaces the draft.
  Malformed input shows an error immediately, unfinished input on blur or attempted submission.
- Adjust `--s2g-color-picker-width` (swatch button), `--s2g-popover-width` (panel) and
  `--s2g-color-field-gap` on the wrapper. The fields wrap when space is tight.
