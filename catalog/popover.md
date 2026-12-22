# Popover

Use a popover for a short form or a few links next to their trigger. Use a [Tooltip](tooltip.md)
for a passive hint, an [ActionMenu](action-menu.md) for commands or a [Dialog](dialog.md) when
the user needs to finish a task before returning to the page.

## HTML

Load the theme or combine the base, popover and text field styles. The popover styles include
the button. Connect each trigger and panel once and call `disconnect()` before removing them.

```html
<div data-s2g-theme="daylight">
  <button type="button" class="s2g-button" id="edit" popovertarget="subject">Edit subject</button>
  <div class="s2g-popover" id="subject" popover="auto" role="group" aria-labelledby="edit">
    <label for="draft">Email subject</label>
    <input class="s2g-text-field" id="draft" type="text" value="The spring guide" />
    <button class="s2g-button" type="button" popovertarget="subject" popovertargetaction="hide">
      Done
    </button>
  </div>
</div>
<script type="module">
  import { connectPopover } from '@slop2gether/theme/components/popover.mjs';

  const disconnect = connectPopover(
    document.querySelector('#edit'),
    document.querySelector('#subject'),
  );
</script>
```

Use unique IDs and a browser with the Popover API. To align with a wider control,
pass it as the optional third argument to `connectPopover`, as in [DateField](date-field.md). The native trigger exposes the expanded state.
Keep the panel mounted after its trigger so hiding it preserves field values.

## React

```tsx
import { Popover, TextLink } from '@slop2gether/react';

export function Help() {
  return (
    <div data-s2g-theme="keynote">
      <Popover label="Publishing help">
        <TextLink href="/guides/scheduling">Schedule a newsletter</TextLink>
        <TextLink href="/guides/testing">Send a test email</TextLink>
      </Popover>
    </div>
  );
}
```

`label` names the trigger and group. Customize the button with `triggerProps`. The ref, ID,
class and style target the panel. Set `--s2g-popover-width` to change its preferred width
(default `20rem`). See the [interactive draft](../examples/gallery/Popover.example.tsx) for
a dedicated close button. Keep draft state above any view that unmounts.

## Interaction

- Click, tap or press Enter or Space on the trigger to toggle the panel. Focus starts on the
  trigger. Tab and Shift+Tab move through the controls and back to the page without a focus trap.
- Escape closes the panel and returns focus to the trigger. Moving focus outside the pair or
  clicking or tapping elsewhere dismisses it without blocking the next interaction.
- Closing does not submit or reset a form. Give any non-submit button `type="button"`.
- The panel follows the trigger on scroll and resize. It can open above, shift inward near an
  edge and scroll internally on short screens. Add `data-s2g-popover-anchor` to an ancestor
  to open above or below the whole group while staying aligned with the button. This keeps
  wrapped [breadcrumbs](breadcrumbs.md) visible when space permits. Add `data-s2g-popover-side`
  to a vertical bar instead to open beside it.
