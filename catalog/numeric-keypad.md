# NumericKeypad

Use a visible number pad for repeated entry of nonnegative amounts. Show the value, unit and
a clear action above the keys. For a quantity with a range and step use [NumberField](number-field.md).

```html
<div data-s2g-theme="daylight">
  <div class="s2g-numeric-keypad" role="group" aria-label="Delivery fee in euros">
    <output>Delivery fee €0</output>
    <button class="s2g-button" type="button">Clear</button>
    <div data-keys dir="ltr">
      <button class="s2g-button" type="button">1</button>
      <button class="s2g-button" type="button">2</button>
      <button class="s2g-button" type="button">3</button>
      <button class="s2g-button" type="button">4</button>
      <button class="s2g-button" type="button">5</button>
      <button class="s2g-button" type="button">6</button>
      <button class="s2g-button" type="button">7</button>
      <button class="s2g-button" type="button">8</button>
      <button class="s2g-button" type="button">9</button>
      <button class="s2g-button" type="button" aria-label="Decimal separator">,</button>
      <button class="s2g-button" type="button">0</button>
      <button class="s2g-button" type="button" aria-label="Delete last digit">⌫</button>
    </div>
  </div>
</div>
```

- In HTML, wire clicks and local key events to the same editing logic. Tab between buttons,
  activate with Space or Enter, and keep focus on the pressed button. Backspace removes one
  character. Delete clears the draft. Accept both period and comma as the decimal key.
- Preserve the draft during editing, including a trailing separator and zeros. Reject a second
  separator and excess digits. Apply rounding and currency rules in the application.
- Adjust key size and spacing with `--s2g-numeric-keypad-height` (default `3rem`) and
  `--s2g-numeric-keypad-gap` (default `--s2g-space-2`).

## React

```tsx
import { useState } from 'react';
import { Button, NumericKeypad } from '@slop2gether/react';

function DeliveryFee() {
  const [amount, setAmount] = useState('');
  return (
    <NumericKeypad
      label="Delivery fee in euros"
      value={amount}
      onValueChange={setAmount}
      integerDigits={4}
      decimalSeparator=","
    >
      <output>Delivery fee €{amount.replace('.', ',') || '0'}</output>
      <Button onClick={() => setAmount('')}>Clear</Button>
    </NumericKeypad>
  );
}
```

Pass a controlled string with a period as the internal separator, or an empty string.
`decimalSeparator` changes the key face. Translate `decimalLabel` and `backspaceLabel` as needed.
`integerDigits` defaults to unlimited and `fractionDigits` to two. Use zero fractional digits
for integers. Set `replaceOnInput` when switching amounts, then turn it off in `onValueChange`
so the first digit replaces the old value and later digits append. Backspace always edits
the existing value.

Children appear above the keys. Keyboard entry works while a button or radio in the group has
focus. Call `preventDefault()` in `onKeyDown` to override a shortcut. `disabled` locks the keypad
buttons and shortcuts. Disable any custom controls in the children separately.
