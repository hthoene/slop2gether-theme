# Dialog

Use a centered dialog for a decision, a side panel to inspect a record or a bottom sheet for
quick edits. All three are modal. Keep longer workflows on a page. Combine the base and dialog styles
with the [Button](button.md) and [TextField](text-field.md) styles used below.

## Confirm an action

```html
<div data-s2g-theme="daylight">
  <button class="s2g-button" id="pause" type="button">Pause delivery</button>
  <dialog
    class="s2g-dialog"
    id="confirm"
    closedby="any"
    aria-labelledby="question"
    aria-describedby="impact"
  >
    <h2 class="s2g-dialog-title" id="question">Pause delivery?</h2>
    <p class="s2g-dialog-description" id="impact">
      Studio notes will stop sending to 348 subscribers. You can resume delivery at any time.
    </p>
    <div class="s2g-dialog-actions">
      <button class="s2g-button" id="cancel" type="button" autofocus>Cancel</button>
      <button class="s2g-button" id="accept" type="button" data-variant="primary">
        Pause delivery
      </button>
    </div>
  </dialog>
  <p role="status" id="delivery">Delivery is active.</p>
</div>
<script type="module">
  import { connectDialog } from '@slop2gether/theme/components/dialog.mjs';

  const dialog = document.querySelector('#confirm');
  connectDialog(dialog);
  document.querySelector('#pause').onclick = () => dialog.showModal();
  document.querySelector('#cancel').onclick = () => dialog.requestClose();
  document.querySelector('#accept').onclick = () => {
    document.querySelector('#delivery').textContent = 'Delivery is paused.';
    dialog.close();
  };
</script>
```

- **Opening** — Keep the dialog inside the themed container. Call `showModal()` from the trigger.
  Setting `open` directly skips modal behavior. The browser makes the rest of the page inert.
- **Focus** — Name the dialog with its visible heading. Reference a short explanation with
  `aria-describedby`. Put the safe action first for confirmations and the first field first for
  forms. Tab and Shift+Tab move between controls. Enter and Space activate focused buttons.
  Closing returns focus to the previously focused element. If the trigger disappears, move focus
  to the next logical control.
- **Closing** — Use `closedby="any"` (the React default) so a click or tap on the backdrop requests
  cancellation like Escape. The gesture must start and end outside the dialog. Clicking its padding
  or dragging out from the content keeps it open. Include a visible button using `requestClose()`.
  `connectDialog()` adds both to browsers without them and lets Safari return focus to the
  button that opened the dialog. React calls it for you.
  Run the action only from its own button or form submission. The `close` event also fires after
  cancellation.
- **Layout** — By default the dialog scrolls as a unit and actions wrap in reading order. Where supported,
  the dialog and backdrop fade without moving or delaying focus. Reduced motion skips the fade.
  Set `--s2g-dialog-width` (default `28rem`), `--s2g-radius-lg` or `--s2g-dialog-backdrop`
  locally. Keep enough contrast between the dialog and its surroundings.

## Open a side panel

Set `data-placement="end"` on the same `<dialog>` to place it at the right edge in left-to-right
layouts or the left edge in right-to-left layouts. Use `start` for the opposite edge. Omit the
attribute or use `center` for the default layout. In React, use the `placement` prop.

Side panels fill the viewport height and use the same width setting as centered dialogs.
On narrow screens the panel shrinks to leave a strip of backdrop for dismissal. For long
read-only details, focus the heading with `tabindex="-1"` and `autofocus` on opening so the
first button does not scroll the beginning out of view.

## Open a bottom sheet

Set `data-placement="bottom"` on the dialog or pass `placement="bottom"` in React. The sheet
sits at the bottom of the viewport in both text directions. It grows with its content and
leaves a strip of backdrop above it for dismissal. On narrow screens it fills the available
width up to `--s2g-dialog-width`. Wider screens center it horizontally.

## Keep the header or actions visible while scrolling

Group scrolling content in `.s2g-dialog-body`. Choose either or both options on the dialog.

- Set `data-sticky-header="true"` or pass `stickyHeader` in React. Place a `.s2g-dialog-header`
  with the title and a Close button before the body. Otherwise keep the title in the body.
- Set `data-sticky-actions="true"` or pass `stickyActions` in React. Place `.s2g-dialog-actions`
  after the body. To scroll the actions with the fields, put them at the end of the body instead.

Keep these sections directly inside the dialog or together inside a single `.s2g-dialog-form`.
Only the body scrolls when space allows. The header and actions can wrap without covering
focused fields. Below `20rem` of viewport height the entire dialog scrolls together.
For a read-only body without interactive controls, add `tabindex="0"` to allow keyboard scrolling.

## Edit a draft in a React bottom sheet

```tsx
import { useId, useRef, useState } from 'react';
import { Dialog } from '@slop2gether/react/dialog';
import { Button, TextField } from '@slop2gether/react';

export function EditSender() {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const hint = useId();
  const [sender, setSender] = useState('North Studio');
  const [draft, setDraft] = useState(sender);

  return (
    <div data-s2g-theme="keynote">
      <p>Sender name: {sender}</p>
      <Button
        onClick={() => {
          dialog.current?.showModal();
          dialog.current?.querySelector('input')?.focus();
        }}
      >
        Edit sender
      </Button>
      <Dialog
        placement="bottom"
        stickyHeader
        stickyActions
        ref={dialog}
        aria-labelledby={title}
        aria-describedby={hint}
      >
        <form
          className="s2g-dialog-form"
          onSubmit={(event) => {
            event.preventDefault();
            setSender(draft);
            dialog.current?.close();
          }}
        >
          <div className="s2g-dialog-header">
            <h2 className="s2g-dialog-title" id={title}>
              Edit sender
            </h2>
            <Button onClick={() => dialog.current?.requestClose()}>Close</Button>
          </div>
          <div className="s2g-dialog-body">
            <p className="s2g-dialog-description" id={hint}>
              Unsaved edits stay here until you leave this page.
            </p>
            <label className="s2g-dialog-field">
              Sender name
              <TextField
                required
                name="sender"
                value={draft}
                onChange={(event) => setDraft(event.currentTarget.value)}
              />
            </label>
          </div>
          <div className="s2g-dialog-actions">
            <Button type="submit" variant="primary">
              Save changes
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
```

The forwarded ref targets the native dialog. Keep it mounted so reopening after a backdrop click,
Escape or Close restores the draft. Store drafts by record ID above any view that can unmount.
If closing would lose edits, call `preventDefault()` in `onCancel` to keep the dialog open for all
three cancellation paths. Calling `close()` directly bypasses this guard. Only clear the draft
after an explicit discard or successful save.

For remote saves, prevent duplicate submissions and wait for success before calling `close()`.
Keep errors visible beside the fields and retain the draft on failure. Avoid `method="dialog"`
when saving asynchronously because it closes the dialog on submission.
