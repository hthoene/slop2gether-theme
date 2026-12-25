# Toast

Use one short sentence to confirm a completed action. Place the toast after its trigger in reading
order, or [keep it at a fixed place](#keep-it-at-a-fixed-place) in app windows. It stays until dismissed or replaced, so readers have unlimited time. Offer one optional
action such as Undo when the app can restore the affected item. For a problem that requires
correction, put a [Notice](notice.md) next to the affected content.

Load the full theme or combine `@slop2gether/theme/base.css` and
`@slop2gether/theme/components/toast.css`. The latter includes the notice and button styles.

## HTML

Keep the polite status region mounted before the first action. The hidden copy reserves space for
the message without announcing it. Keep all buttons outside the live region. For a simple
confirmation, omit the Undo button and keep the dismiss button last.

```html
<div data-s2g-theme="daylight">
  <button type="button" class="s2g-button" id="bookmark">Remove bookmark</button>
  <div class="s2g-notice s2g-toast" data-open="false" id="feedback">
    <span role="status" aria-atomic="true"><span aria-hidden="true">Bookmark removed.</span></span>
    <div class="s2g-toast-actions" aria-hidden="true">
      <button type="button" class="s2g-button" disabled>Undo</button>
      <button
        type="button"
        class="s2g-button s2g-icon-button"
        aria-label="Dismiss message"
        disabled
      >
        <span aria-hidden="true">
          <svg viewBox="0 0 16 16" stroke="currentColor" stroke-width="1.5">
            <path d="M3 3l10 10M13 3 3 13" />
          </svg>
        </span>
      </button>
    </div>
  </div>
</div>
```

- **Show** — After success, set `data-open="true"`, enable the buttons and remove `aria-hidden`
  from the group. Replace the contents of the status with a plain text node. Leave focus in place.
- **Update** — Replace the text and optional action together. Keep the same status element.
- **Lock** — Set `aria-disabled="true"` on the open toast and each button. Keep the buttons
  focusable. Block clicks and consume Escape before running actions, moving focus or dismissing
  messages. Keep updating the status region.
- **Act** — Tab to Undo and press Enter or Space, or click or tap it. Restore the item and close.
- **Dismiss** — Activate the dismiss button or press Escape on any button to close without
  undoing. When closing with focus in the group, return it to the control focused before entering
  the group. Restore the initial attributes and wrap the message in an `aria-hidden="true"` span.

## React

```tsx
import { useState } from 'react';
import { Button, Toast } from '@slop2gether/react';

export function Bookmark() {
  const [saved, setSaved] = useState(true);
  const [confirmation, setConfirmation] = useState({ open: false, removed: true });
  return (
    <div data-s2g-theme="keynote">
      <Button
        onClick={() => {
          setSaved(!saved);
          setConfirmation({ open: true, removed: saved });
        }}
      >
        {saved ? 'Remove bookmark' : 'Add bookmark'}
      </Button>
      <Toast
        open={confirmation.open}
        onDismiss={() => setConfirmation({ ...confirmation, open: false })}
        action={confirmation.removed ? { label: 'Undo', onClick: () => setSaved(true) } : undefined}
      >
        {confirmation.removed ? 'Bookmark removed.' : 'Bookmark added.'}
      </Toast>
    </div>
  );
}
```

Start with `open={false}` and keep the component mounted. Pass localized text as children and
translate `dismissLabel` (default “Dismiss message”) and `action.label`. Activating the optional
button calls `action.onClick` followed by `onDismiss`. Escape and the dismiss button only call
`onDismiss`. Keep the trigger mounted so focus can return. The ref and native attributes target
the outer div.

Set `aria-disabled={true}` or `aria-disabled="true"` on `Toast` to lock the action, both dismissal
controls and Escape. The buttons stay focusable and the status still announces updates. The app
can still change `open`, enqueue messages or call `dismissAll()`. Set the prop to `false` or
`"false"` to resume interaction with the current queue.

In the flow, the toast keeps its space when closed, wraps long text and moves the controls below it when needed.
Override `--s2g-notice-color` to recolor the information icon. Reduced motion disables the fade.

## Keep it at a fixed place

Set `fixed` to float the toast at the lower edge of the window. Showing and closing it never moves
the page, and everything around it stays clickable. It works the same with `useToastQueue`.

```tsx
import { useState } from 'react';
import { AppShell, Button, PageHeader, StatusBar, Toast } from '@slop2gether/react';

export function SeedLibrary() {
  const [lent, setLent] = useState(false);
  const [open, setOpen] = useState(false);

  function lend() {
    setLent(true);
    setOpen(true);
  }

  return (
    <div data-s2g-theme="daylight">
      <AppShell
        header={<strong>Quillmere Seed Library</strong>}
        footer={<StatusBar aria-label="Stock" documentStatus={`${lent ? 11 : 12} packets left`} />}
      >
        <PageHeader
          heading="Blue Hopi maize"
          actions={<Button onClick={lend}>Lend a packet</Button>}
        />
        <p>Sow in May, 4 cm deep. Return two ears after the harvest.</p>
        <Toast
          fixed
          open={open}
          onDismiss={() => setOpen(false)}
          action={{ label: 'Undo', onClick: () => setLent(false) }}
        >
          Packet lent until October.
        </Toast>
      </AppShell>
    </div>
  );
}
```

In plain HTML, add `data-fixed` to the markup above and call `placeToast` once. It follows
`data-open` from then on. It returns a function that ends the placement.

```html
<script type="module">
  import { placeToast } from '@slop2gether/theme/components/toast.mjs';

  placeToast(document.querySelector('#feedback'));
</script>
```

- **Bars** — The toast moves above the [AppShell](app-shell.md) footer,
  [BottomNavigation](bottom-navigation.md), [FormSaveBar](form-save-bar.md),
  [StatusBar](status-bar.md) and an open [ConsentChoices](consent-choices.md) notice when they would
  lie beneath it, and follows when their height changes. Add `data-toast-clear` to a bar of your own.
- **Focused field** — The toast moves above the focused control and an on-screen keyboard. In a
  window too low for everything, such as at high zoom, it covers a bar rather than the control.
- **Reading order** — Keep the toast after the content it belongs to, for example as the last child
  of the view. Avoid parents with `transform` or `filter`, which confine it to their own area.
- **Dialogs** — A modal dialog covers a toast of the page and keeps screen readers from announcing
  it. For work inside the dialog, mount a second fixed toast in that dialog. It stays clear of the
  dialog actions. For a result that closes the dialog, open the page toast after closing.
- **Print** — A fixed toast is left out.

| CSS variable         | Default              | Purpose                                                  |
| -------------------- | -------------------- | -------------------------------------------------------- |
| `--s2g-toast-inset`  | `var(--s2g-space-4)` | Distance from the edges and bars, at least the safe area |
| `--s2g-toast-width`  | `32rem`              | Greatest width                                           |
| `--s2g-toast-margin` | `auto`               | `0 auto` places it at the start, `auto 0` at the end     |
| `--s2g-toast-layer`  | `10`                 | `z-index` above the page                                 |

## Queue multiple messages

Keep one status region for the queue. Append incoming messages in order without changing the
visible message or moving focus. On dismissal, show the next message and its own action together.
Replace the text node even for consecutive identical messages. Close the toast only when the
queue is empty.

In React, call `useToastQueue` once per queue and keep one `Toast` mounted. Pass each
`ToastMessage` to `enqueue`, including its optional action. `count` includes the visible message.
Spread `toastProps` onto the toast so dismissal, Escape and the action all advance the queue.
Its `messageKey` refreshes the text inside the live region. Keep the toast itself unkeyed.

Pass a localized `dismissAllLabel` to show a separate button before the close icon when at least
two messages remain. It clears the visible and waiting messages without running their actions.
Escape still dismisses only the visible message. The next `enqueue` starts a fresh queue.
For a control outside the toast, omit the label and call the hook's `dismissAll()` instead.

### Group repeated notifications

Pass the same `groupKey` string for updates that share a message and action. The first entry
keeps its position, text and action, even when other messages arrive between repeats. Each
repeat increments its total in the visible or waiting entry. Entries without a key stay
separate, even with identical text. Use distinct keys for actions on different records.

The status shows the original message once and adds a count such as “(×3)” from the second
occurrence onward. Supply `formatGroup(message, count)` to localize the entire status text.
Each group contributes one to `count`. Acting runs the first action once and dismisses the
group. Closing it clears all its occurrences, so the next update starts at one.

```tsx
import { Button, Toast, useToastQueue } from '@slop2gether/react';

export function UploadUpdates({ preview }: { preview: (file: string) => void }) {
  const { enqueue, count, toastProps } = useToastQueue({
    dismissAllLabel: 'Dismiss all',
    formatGroup: (message, count) => `${message} (${count} notifications)`,
  });

  function showUpdates() {
    for (const file of ['Agenda', 'Notes', 'Agenda']) {
      enqueue({
        groupKey: file,
        message: `${file} updated.`,
        action: { label: `View ${file}`, onClick: () => preview(file) },
      });
    }
    enqueue({ message: 'All files synced.' });
  }

  return (
    <div data-s2g-theme="keynote">
      <Button onClick={showUpdates}>Queue 4 updates</Button>
      <span>{count} in queue</span>
      <Toast {...toastProps} />
    </div>
  );
}
```
