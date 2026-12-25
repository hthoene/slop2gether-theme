# Disclosure

Use a disclosure for optional details or longer settings. Use [Accordion](accordion.md) to group
related sections and optionally limit the group to one open section.
Use [Tabs](tabs.md) when only one view should be visible at a time.

```html
<div data-s2g-theme="daylight">
  <details class="s2g-disclosure" open>
    <summary data-dirty="true" aria-description="Unsaved changes. Enter a display name.">
      Sender details
      <span class="s2g-disclosure-error" aria-hidden="true">!</span>
    </summary>
    <div>
      <label>
        Display name
        <input name="sender" required aria-invalid="true" aria-describedby="sender-error" />
      </label>
      <div id="sender-error">Enter a display name.</div>
    </div>
  </details>
</div>
```

- Make the first child a `summary` with a descriptive text label. Put all controls and links
  in the following `div`. Long labels wrap. The chevron turns with a short transition, or without
  one when reduced motion is preferred.
- Click the summary or focus it with Tab and press Enter or Space. The browser handles focus,
  announces the expanded state and skips collapsed content in the tab order. Keep the native
  semantics and avoid extra key handlers.
- To lock a heading, set `aria-disabled="true"` on the summary and cancel its click event
  with JavaScript. This also covers Enter and Space. Leave the summary focusable.
- Omit `open` to start collapsed. Leave `name` unset for independent sections. Keep content
  mounted so drafts survive. Collapsed fields still participate in submission and validation.
- Set `data-dirty="false"` on an editable summary to reserve space for a dot after the title.
  The title starts at the same edge with and without it. While edits
  are unsaved, switch to `"true"` and include a localized message in `aria-description`.
  Clear the dot and its message after a successful save or when edits are reverted.
- For invalid fields, put a circled exclamation mark in the summary as shown above. Describe
  the error with localized text in `aria-description` and explain the correction at the field.
  When valid, empty the span to reserve space and remove only the error from the description.

## React

```tsx
import { useState } from 'react';
import { Disclosure, FormField, TextField } from '@slop2gether/react';

export function SenderDetails({ savedName }: { savedName: string }) {
  const [name, setName] = useState(savedName);
  const error = name.trim() ? null : 'Enter a display name.';

  return (
    <Disclosure summary="Sender details" dirty={name !== savedName} error={error} open>
      <FormField label="Display name" error={error}>
        <TextField
          name="sender"
          required
          value={name}
          onChange={(event) => setName(event.currentTarget.value)}
        />
      </FormField>
    </Disclosure>
  );
}
```

Set `aria-disabled` to `true` or `"true"` to keep the current open or closed state. The summary
stays focusable and visible fields stay editable. Use Accordion for single-open groups so
opening a sibling cannot close a locked section.

Pass a boolean `dirty` to keep space for the dot as the draft changes. Use `unsavedLabel`
to translate “Unsaved changes”. The summary describes pending edits before any error.

Pass a localized `error` string to mark the summary and describe the problem even when
collapsed. The summary keeps its accessible name. Pass `null` to reserve the marker's space
while valid, or omit `error` for sections without validation.

The ref and native attributes target `details`. Read `event.currentTarget.open` in `onToggle`
to track changes. Set `--s2g-disclosure-inset` locally to adjust the inline padding of both
the summary and the content. Load `@slop2gether/theme/base.css` and
`@slop2gether/theme/components/disclosure.css` for standalone use.
