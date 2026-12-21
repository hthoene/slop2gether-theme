# IconButton

Use a familiar symbol for a compact command such as moving to the next issue. If the action is
ambiguous, use a [Button](button.md) with visible text. Load the base and
`components/icon-button.css`, which includes the button styles.

```html
<div data-s2g-theme="keynote">
  <button class="s2g-button s2g-icon-button" type="button" aria-label="Next issue">
    <span aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="m9 5 7 7-7 7" />
      </svg>
    </span>
  </button>
</div>
```

- **Name** — Describe the action and its target in `aria-label`. Keep the icon decorative and
  non-interactive. A tooltip can add context. The name must work without it.
- **Interaction** — Handle `click` on the button. Tab shows the focus outline. Enter and Space
  activate the command. For a toggle, keep the label stable, update `aria-pressed` and show the
  change visually, for example with a filled star.
- **Size** — Both dimensions have a minimum of `--s2g-control-height` (2.25rem, rising to 2.75rem
  on narrow screens or with a coarse pointer). Let rows wrap with a gap of `--s2g-space-2` and
  leave space around the outline. Resize an SVG without dimensions locally without shrinking
  the button.

```css
.issue-actions .s2g-icon-button {
  --s2g-icon-size: 0.875rem;
}
```

## React

```tsx
import { IconButton } from '@slop2gether/react/icon-button';

export function NextIssue({ onNext }: { onNext: () => void }) {
  return (
    <IconButton label="Next issue" onClick={onNext}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="m9 5 7 7-7 7" />
      </svg>
    </IconButton>
  );
}
```

Pass a non-empty `label` and one icon element. The component sets `aria-label` and hides the icon
from assistive technology. It forwards the ref, native attributes, `variant` and `loading` to
[Button](button.md). The defaults are `type="button"` and `variant="secondary"`.
