# ActionSheet

Offer a short list of commands for one object. Name the object in the heading, keep
frequent actions first and label destructive commands with their scope. Use
[ActionMenu](action-menu.md) for a menu anchored to a trigger and
[BottomSheet](bottom-sheet.md) for details or editing.

Load `base.css` and `components/action-sheet.css`. The latter imports BottomSheet,
including [Dialog](dialog.md), [Button](button.md) and [IconButton](icon-button.md).

## HTML

```html
<div data-s2g-theme="daylight">
  <button type="button" class="s2g-button" aria-haspopup="dialog" id="open-take">
    Ferry bell actions
  </button>
  <p role="status" id="take-status">To review</p>
  <dialog
    class="s2g-dialog s2g-bottom-sheet s2g-action-sheet"
    data-placement="bottom"
    data-expanded="false"
    aria-labelledby="take-title"
    closedby="any"
    id="take"
  >
    <div class="s2g-bottom-sheet-header">
      <h2 class="s2g-dialog-title" id="take-title">Ferry bell</h2>
      <button class="s2g-button" type="button" id="resize-take">
        <span class="s2g-bottom-sheet-label">Expand</span>
      </button>
      <button class="s2g-button" type="button" id="close-take">
        <span class="s2g-action-sheet-label">Close</span>
      </button>
    </div>
    <div class="s2g-dialog-body" tabindex="0">
      <div class="s2g-action-sheet-group">
        <button class="s2g-button" type="button" value="review">
          <span class="s2g-action-sheet-label">Mark as reviewed</span>
        </button>
      </div>
      <div class="s2g-action-sheet-group" data-variant="destructive">
        <button class="s2g-button" type="button" value="trash">
          <span class="s2g-action-sheet-label">Move to trash</span>
        </button>
      </div>
    </div>
    <div class="s2g-dialog-actions">
      <button class="s2g-button" type="button" id="cancel-take">
        <span class="s2g-action-sheet-label">Cancel</span>
      </button>
    </div>
  </dialog>
</div>
<script type="module">
  import { connectDialog } from '@slop2gether/theme/components/dialog.mjs';

  const sheet = document.querySelector('#take');
  connectDialog(sheet);
  document.querySelector('#open-take').onclick = (event) => {
    event.currentTarget.focus();
    sheet.showModal();
  };
  document.querySelector('#resize-take').onclick = (event) => {
    const expand = sheet.dataset.expanded !== 'true';
    sheet.dataset.expanded = String(expand);
    event.currentTarget.firstElementChild.textContent = expand ? 'Collapse' : 'Expand';
  };
  document.querySelector('#close-take').onclick = () => sheet.requestClose();
  document.querySelector('#cancel-take').onclick = () => sheet.requestClose();
  for (const button of sheet.querySelectorAll('button[value]')) {
    button.onclick = () => {
      sheet.close();
      document.querySelector('#take-status').textContent =
        button.value === 'trash' ? 'In trash' : 'Reviewed';
    };
  }
</script>
```

## React

```tsx
import { useRef, useState } from 'react';
import { ActionSheet, Button } from '@slop2gether/react';

export function Take() {
  const sheet = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState('To review');

  return (
    <div data-s2g-theme="keynote">
      <Button
        aria-haspopup="dialog"
        onClick={(event) => {
          event.currentTarget.focus();
          sheet.current?.showModal();
        }}
      >
        Ferry bell actions
      </Button>
      <p role="status">{status}</p>
      <ActionSheet
        ref={sheet}
        heading="Ferry bell"
        items={[
          { value: 'review', label: 'Mark as reviewed' },
          { value: 'trash', label: 'Move to trash', variant: 'destructive' },
        ]}
        onAction={(value) => setStatus(value === 'trash' ? 'In trash' : 'Reviewed')}
      />
    </div>
  );
}
```

## Interaction and sizing

- Open the native dialog with `showModal()`. Focus starts on the size button. Tab and Shift+Tab
  reach Close, the scroll area, enabled commands and Cancel. Enter or Space activates a button.
  Focus returns to the opener. If an action removes it, focus a nearby item.
- Give each item a unique `value`, a visible `label` and optionally a decorative `icon` or
  `disabled` state. React groups items with `variant: 'destructive'` after ordinary commands,
  preserving order within each group. Selecting a command closes the sheet before calling
  `onAction(value)`. Provide a way to undo removal or confirm irreversible changes separately.
- Cancel, Close, Escape and backdrop dismissal request cancellation without choosing a command.
  Translate `cancelLabel`, `closeLabel`, `expandLabel` and `collapseLabel` together. React includes
  BottomSheet drag handling. For HTML, reuse the header gesture code in its example.
- The sheet fits its contents until it reaches the available height. Set
  `--s2g-action-sheet-height` locally for a fixed collapsed height. BottomSheet padding,
  expanded height and dialog width are also configurable.
