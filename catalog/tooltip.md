# Tooltip

Use a tooltip for a short, optional description of a focusable control. Keep the control's
accessible name separate. Show essential instructions and errors inline so touch users can read
them too. Use [Popover](popover.md) for links or fields and [Disclosure](disclosure.md) for longer content.

## HTML

Load the theme or combine the base, tooltip and [Button](button.md) styles. Import the small
behavior module through a bundler or serve it next to the CSS and use its relative URL.

```html
<div data-s2g-theme="daylight">
  <button class="s2g-button" type="button" aria-describedby="pin-hint" id="pin">Pin note</button>
  <span class="s2g-tooltip" id="pin-hint" role="tooltip" popover="manual">
    <span>Keep this note at the top of the list.</span>
  </span>
</div>
<script type="module">
  import { connectTooltip } from '@slop2gether/theme/components/tooltip.mjs';

  const disconnect = connectTooltip(
    document.querySelector('#pin'),
    document.querySelector('#pin-hint'),
  );
</script>
```

Append the unique hint ID to any existing `aria-describedby` IDs. Avoid a duplicate `title`.
Keep the inner span for the visible surface. Call `disconnect()` before removing either element.
Use a browser with the Popover API.

## React

```tsx
import { Button, Tooltip } from '@slop2gether/react';

export function PinNote({ onPin }: { onPin: () => void }) {
  return (
    <div data-s2g-theme="keynote">
      <Tooltip hint="Keep this note at the top of the list.">
        <Button onClick={onPin}>Pin note</Button>
      </Tooltip>
    </div>
  );
}
```

Pass a single focusable HTML element or a component that forwards ARIA attributes to its single
focusable root. Tooltip appends its ID to existing descriptions and preserves the child's handlers
and ref. Its own ref, class and style target the tooltip.

## Interaction and layout

- Hover the control or move keyboard focus to it with Tab or Shift+Tab. Focus stays on the control.
  Move the pointer onto the hint to keep reading. Leaving both dismisses it once keyboard focus
  has moved away.
- Escape closes the hint without activating the control. Hover again or return focus to reopen it.
- The popover stays in the theme, outside the page layout. It shifts sideways near an edge and
  opens above when space below runs out. Set `--s2g-tooltip-width` to change the maximum width
  (default `18rem`). Keep hints concise and free of links, buttons and other focus targets.
