# Notice

Place a notice next to the content it affects. Start with a visible, localized label that conveys
the meaning without color. Explain the consequence and a useful next step. Load the whole theme or
combine `@slop2gether/theme/base.css` with `@slop2gether/theme/components/notice.css`.

## Information

Use `info` (the default) for context that helps someone make a choice.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-notice" data-variant="info" role="note">
    <strong class="s2g-notice-label">About sender changes</strong>
    Changes apply to future newsletters. Scheduled emails keep their current sender.
  </div>
</div>
```

## Warnings and errors in React

Use `warning` for a risk before an action and `error` when something has failed. Keep the user's
input available for correction or retry.

```tsx
import { Notice } from '@slop2gether/react/notice';

export function SenderNotice({ saveFailed }: { saveFailed: boolean }) {
  return (
    <div data-s2g-theme="keynote">
      {saveFailed ? (
        <Notice key="failure" variant="error" label="Error saving sender details" role="alert">
          Your changes are still here. Check your connection and try again.
        </Notice>
      ) : (
        <Notice variant="warning" label="Warning">
          Changing the reply-to address pauses delivery until you verify the new address.
        </Notice>
      )}
    </div>
  );
}
```

- **Structure** — The required `label` appears above the message passed as children. Native
  attributes and the forwarded ref target the outer div.
- **Announcements** — Keep the default `role="note"` for static content. Use a persistent
  `role="status"` for routine updates. Reserve `role="alert"` for urgent new failures.
  For feedback about a single field, associate its message using `aria-describedby`.
- **Keyboard** — Leave focus in place. The notice itself has no tab stop. If a link is needed,
  use a native anchor with a descriptive name. Tab reaches it and Enter follows it.
- **Layout** — Labels reserve space for the folded corner and wrap at narrow widths. Override `--s2g-notice-padding`
  (default `var(--s2g-space-3) var(--s2g-space-4)`) or `--s2g-notice-color` (fold and
  background tint) on the notice or its container. Check text contrast in both modes.
