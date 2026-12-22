# ColorSwatches

Use a row of named inks for a short working palette. Keep names stable and mark the active
choice with a check and a pressed state. Put a separate [ColorField](color-field.md) beside
the palette to edit the active ink. Explain which artwork will change.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-color-swatches" role="group" aria-label="Print inks">
    <button class="s2g-button" type="button" aria-pressed="true" value="sky">
      <span aria-hidden="true" style="background-color: #6062db">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M3 8l3 3 7-7" />
        </svg>
      </span>
      Sky
    </button>
    <button class="s2g-button" type="button" aria-pressed="false" value="sun">
      <span aria-hidden="true" style="background-color: #ffb52e"></span>
      Sun
    </button>
  </div>
</div>
<script>
  const inks = document.querySelector('.s2g-color-swatches');
  inks.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    inks.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-pressed', 'true');
    button.querySelector('span').append(inks.querySelector('svg'));
  });
</script>
```

Tab to a button and press Space or Enter to choose its ink. Clicking or tapping the current
ink can reactivate a tool. Use `--s2g-color-swatches-width` to size columns for longer names
and `--s2g-color-swatches-gap` to change spacing. Columns wrap as space decreases.

## React

```tsx
import { useState } from 'react';
import { ColorSwatches } from '@slop2gether/react/color-swatches';

const inks = [
  { id: 'sky', label: 'Sky', color: '#6062db' },
  { id: 'sun', label: 'Sun', color: '#ffb52e' },
];

export function PrintInks() {
  const [ink, select] = useState('sky');
  return <ColorSwatches aria-label="Print inks" items={inks} value={ink} onValueChange={select} />;
}
```

Use a unique `id` per item. Store that ID in `value` and in any artwork that refers to the ink.
`onValueChange` receives the chosen ID, including repeat activations. Two items can share
a CSS `color` and still be edited separately. Set `disabled` on an item or the whole palette.
The ref and native attributes target the group.
