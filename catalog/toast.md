# Toast

Use one short sentence to confirm a completed action. Place the toast after its trigger in reading
order. It stays until dismissed or replaced, so readers have unlimited time. For a problem that
requires correction, put a [Notice](notice.md) next to the affected content.

Load the full theme or combine `@slop2gether/theme/base.css` and
`@slop2gether/theme/components/toast.css`. The latter includes the notice and button styles.

## HTML

Keep the polite status region mounted before the first action. The hidden copy reserves space for
the message without announcing it. Keep the dismiss button outside the live region.

```html
<div data-s2g-theme="daylight">
  <button type="button" class="s2g-button" id="bookmark">Add bookmark</button>
  <div class="s2g-notice s2g-toast" data-open="false" id="feedback">
    <span role="status" aria-atomic="true"><span aria-hidden="true">Bookmark added.</span></span>
    <button
      type="button"
      class="s2g-button"
      aria-label="Dismiss message"
      aria-hidden="true"
      disabled
    >
      <svg aria-hidden="true" viewBox="0 0 16 16" stroke="currentColor" stroke-width="1.5">
        <path d="M3 3l10 10M13 3 3 13" />
      </svg>
    </button>
  </div>
</div>
```

- **Show** — After success, set `data-open="true"`, enable the button and remove its
  `aria-hidden`. Replace the contents of the status with a plain text node. Leave focus in place.
- **Update** — Replace the text with the latest result. Keep the same status element.
- **Dismiss** — Tab to the button and press Enter, Space or Escape, or click or tap it.
  Return focus to the previous control if the button has focus. Restore the initial attributes
  and wrap the message in an `aria-hidden="true"` span again. Scope Escape to the dismiss button.

## React

```tsx
import { useState } from 'react';
import { Button, Toast } from '@slop2gether/react';

export function Bookmark({ add }: { add: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div data-s2g-theme="keynote">
      <Button
        onClick={() => {
          add();
          setOpen(true);
        }}
      >
        Add bookmark
      </Button>
      <Toast open={open} onDismiss={() => setOpen(false)} dismissLabel="Dismiss message">
        Bookmark added.
      </Toast>
    </div>
  );
}
```

Start with `open={false}` and keep the component mounted. Pass localized text as children and
translate `dismissLabel` (default “Dismiss message”). `onDismiss` requests closure without undoing
the action. The ref and native attributes target the outer div.

The toast keeps its space when closed, wraps long text and moves the button below it when needed.
Override `--s2g-notice-color` for the tint and folded corner. Reduced motion disables the fade.
