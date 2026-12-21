# Notice

Place a notice next to the content it affects. Start with a visible, localized label that conveys
the meaning without color. Explain the consequence and a useful next step. Load the whole theme or
combine `@slop2gether/theme/base.css` with `@slop2gether/theme/components/notice.css`.

## Dismissible information

Use `info` (the default) for context that helps someone make a choice. Offer dismissal only if
the user can safely continue without the message. Keep the form mounted and hide only the notice.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-notice" data-variant="info" role="note">
    <div class="s2g-notice-header">
      <strong class="s2g-notice-label">About sender changes</strong>
      <button class="s2g-button s2g-icon-button" type="button" aria-label="Dismiss sender notice">
        <span aria-hidden="true">
          <svg viewBox="0 0 16 16" stroke="currentColor" stroke-width="1.5">
            <path d="M3 3l10 10M13 3 3 13" />
          </svg>
        </span>
      </button>
    </div>
    <div class="s2g-notice-body">Scheduled emails keep their current sender.</div>
  </div>
</div>
```

Handle the button's `click` in your app. To pause dismissal in HTML, set `aria-disabled="true"`
on the button and ignore clicks while it is disabled. Move focus to a related control when
removing the notice. For a permanent notice, place the strong label directly inside
`.s2g-notice` and omit the header and button. Keep the message in `.s2g-notice-body`.

In React, providing `onDismiss` adds the button. The parent controls visibility. Set
`dismissLabel` to a localized action and target (defaults to "Dismiss" followed by the label).

```tsx
import { useRef, useState } from 'react';
import { Notice } from '@slop2gether/react/notice';

export function SenderForm() {
  const sender = useRef<HTMLInputElement>(null);
  const [visible, setVisible] = useState(true);

  return (
    <form data-s2g-theme="daylight">
      <label>
        Sender name
        <input ref={sender} name="sender" />
      </label>
      {visible && (
        <Notice
          label="About sender changes"
          dismissLabel="Dismiss sender notice"
          onDismiss={() => {
            setVisible(false);
            sender.current?.focus();
          }}
        >
          Scheduled emails keep their current sender.
        </Notice>
      )}
    </form>
  );
}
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
- **Keyboard** — The notice itself has no tab stop. Tab reaches the optional close button.
  When enabled, Enter and Space dismiss without submitting or resetting the form. If a link is needed,
  use a native anchor with a descriptive name. Tab reaches it and Enter follows it.
- **Disabled dismissal** — Set `aria-disabled` to `true` or `"true"` on React `Notice`. The built-in
  close button stays focusable. Clicks, taps, Enter and Space leave the notice in place without
  calling `onDismiss`. Set the prop to `false` or remove it to allow dismissal again.
- **Layout** — The label and message share a column beside a decorative status icon. The
  theme supplies a circled i, a warning triangle or an octagon with a cross. Keep the
  meaning in the label for people who cannot see the icon.
- **Customization** — Set `--s2g-notice-padding` (default `var(--s2g-space-3) var(--s2g-space-4)`)
  or `--s2g-notice-color` on the notice or its container. The color changes only the icon.
  Check its contrast against `--s2g-surface` in both modes.
