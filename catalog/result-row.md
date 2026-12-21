# ResultRow

Use one list item per directory entry. Put the detail link or button in the title and a separate
action beside it. Keep the description short and use optional metadata for facts people compare.
Load `components/result-row.css` with the base and the action's own stylesheet.

```html
<div data-s2g-theme="keynote">
  <ul class="s2g-result-list" aria-label="Darkrooms for hire">
    <li class="s2g-result-row">
      <div class="s2g-result-row-header">
        <div class="s2g-result-row-title">
          <a href="/darkrooms/ferry-lane">Ferry Lane Darkroom</a>
        </div>
        <button
          class="s2g-button"
          type="button"
          aria-pressed="false"
          aria-label="Save Ferry Lane Darkroom"
        >
          Save
        </button>
      </div>
      <div>Print black and white negatives up to 6 × 7 cm on a De Vere enlarger.</div>
      <div class="s2g-result-row-meta">£9 per hour · Chemistry included</div>
    </li>
  </ul>
</div>
<script type="module">
  const save = document.querySelector('.s2g-result-row-header button');
  save.onclick = () => {
    const saved = save.getAttribute('aria-pressed') !== 'true';
    save.setAttribute('aria-pressed', String(saved));
    save.dataset.variant = saved ? 'primary' : 'secondary';
  };
</script>
```

- Tab reaches the title first and the optional action next. Enter follows a link. Use a native
  `button` with `type="button"` and `aria-haspopup="dialog"` to open a [Dialog](dialog.md) in place.
  Enter and Space activate buttons.
- Leave the row itself unfocusable and attach handlers only to the controls. Never nest controls.
  Include the entry name in each [Button](button.md) or [IconButton](icon-button.md) label.
- Long titles wrap and the action moves to a new line when space runs out. Adjust
  `--s2g-result-row-padding` to change the block padding (default `--s2g-space-3`).

## React

```tsx
import { useState } from 'react';
import { Button, ResultRow } from '@slop2gether/react';

export function Darkrooms() {
  const [saved, setSaved] = useState(false);
  return (
    <ul className="s2g-result-list" aria-label="Darkrooms for hire">
      <ResultRow
        title={<a href="/darkrooms/ferry-lane">Ferry Lane Darkroom</a>}
        description="Print black and white negatives up to 6 × 7 cm on a De Vere enlarger."
        metadata="£9 per hour · Chemistry included"
        action={
          <Button
            aria-label="Save Ferry Lane Darkroom"
            aria-pressed={saved}
            variant={saved ? 'primary' : 'secondary'}
            onClick={() => setSaved(!saved)}
          >
            Save
          </Button>
        }
      />
    </ul>
  );
}
```

Pass a link or button as `title`. Omit `metadata` or `action` when unnecessary. Keep saved state
in the application, keyed by entry. The ref and other native attributes target the list item.
