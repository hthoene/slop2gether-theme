# BottomSheet

Use a mobile sheet for one task tied to the current item, such as checking a pickup and
editing a driver note. Keep the most useful details first. For a short panel that grows with
its content, use [Dialog](dialog.md) with bottom placement instead.

Load `base.css` and `components/bottom-sheet.css`. The latter imports Dialog and
[IconButton](icon-button.md), including [Button](button.md). Add
[TextField](text-field.md) for these examples.

## HTML

```html
<div data-s2g-theme="daylight">
  <button type="button" class="s2g-button" id="pickup">Pickup details</button>
  <p role="status" id="saved">Bring the folding trolley.</p>
  <dialog
    class="s2g-dialog s2g-bottom-sheet"
    data-placement="bottom"
    data-expanded="false"
    aria-labelledby="stop"
    closedby="any"
    id="sheet"
  >
    <div class="s2g-bottom-sheet-header">
      <h2 class="s2g-dialog-title" id="stop">Stop 4</h2>
      <button class="s2g-button" type="button" id="size">Expand</button>
      <button class="s2g-button" type="button" id="dismiss">Close</button>
    </div>
    <div class="s2g-dialog-body" tabindex="0">
      <strong>Kiln Lane Pottery · 10:40–11:00</strong>
      <label class="s2g-dialog-field">
        Driver note
        <input id="note" class="s2g-text-field" value="Bring the folding trolley." />
      </label>
      <p class="s2g-dialog-description">Use the blue gate on Reed Street for both crates.</p>
    </div>
    <div class="s2g-dialog-actions">
      <button class="s2g-button" type="button" data-variant="primary" id="save">Save note</button>
    </div>
  </dialog>
</div>
<script type="module">
  import { connectDialog } from '@slop2gether/theme/components/dialog.mjs';

  const sheet = document.querySelector('#sheet');
  connectDialog(sheet);
  const header = sheet.querySelector('.s2g-bottom-sheet-header');
  const size = document.querySelector('#size');
  function resize(expanded) {
    sheet.dataset.expanded = String(expanded);
    size.textContent = expanded ? 'Collapse' : 'Expand';
  }
  size.onclick = () => resize(sheet.dataset.expanded !== 'true');
  document.querySelector('#pickup').onclick = (event) => {
    event.currentTarget.focus();
    sheet.showModal();
    fit();
  };
  document.querySelector('#dismiss').onclick = () => sheet.requestClose();
  document.querySelector('#save').onclick = () => {
    document.querySelector('#saved').textContent = document.querySelector('#note').value;
    sheet.close();
  };

  function fit() {
    if (!sheet.open || !window.visualViewport) return;
    const { height, offsetTop } = window.visualViewport;
    const bottom = Math.max(0, window.innerHeight - height - offsetTop);
    sheet.style.setProperty('--_s2g-dialog-viewport', height + 'px');
    sheet.style.setProperty('--_s2g-dialog-bottom', bottom + 'px');
    sheet.querySelector(':focus')?.scrollIntoView({ block: 'nearest' });
  }
  window.visualViewport?.addEventListener('resize', fit);
  window.visualViewport?.addEventListener('scroll', fit);

  let start;
  header.onpointerdown = (event) => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('button')) return;
    header.setPointerCapture(event.pointerId);
    start = { id: event.pointerId, y: event.clientY, height: sheet.offsetHeight };
  };
  header.onpointermove = (event) => {
    if (start?.id !== event.pointerId) return;
    const height = start.height + start.y - event.clientY;
    sheet.dataset.dragging = '';
    sheet.style.setProperty('--_s2g-sheet-drag', Math.max(0, height) + 'px');
  };
  header.onpointerup = (event) => {
    if (start?.id !== event.pointerId) return;
    const delta = event.clientY - start.y;
    if (delta < -40) resize(true);
    else if (delta > 40 && sheet.dataset.expanded === 'true') resize(false);
    else if (delta > 80) sheet.requestClose();
  };
  header.onlostpointercapture = () => {
    start = undefined;
    delete sheet.dataset.dragging;
    sheet.style.removeProperty('--_s2g-sheet-drag');
  };
</script>
```

## React

```tsx
import { useRef, useState } from 'react';
import { BottomSheet, Button, TextField } from '@slop2gether/react';

export function Pickup() {
  const sheet = useRef<HTMLDialogElement>(null);
  const [note, setNote] = useState('Bring the folding trolley.');
  const [draft, setDraft] = useState(note);

  function save() {
    setNote(draft);
    sheet.current?.close();
  }

  return (
    <div data-s2g-theme="keynote">
      <Button
        onClick={(event) => {
          event.currentTarget.focus();
          sheet.current?.showModal();
        }}
      >
        Pickup details
      </Button>
      <p role="status">{note}</p>
      <BottomSheet
        ref={sheet}
        heading="Stop 4"
        actions={
          <Button variant="primary" onClick={save}>
            Save note
          </Button>
        }
      >
        <strong>Kiln Lane Pottery · 10:40–11:00</strong>
        <label className="s2g-dialog-field">
          Driver note
          <TextField value={draft} onChange={(event) => setDraft(event.currentTarget.value)} />
        </label>
        <p className="s2g-dialog-description">Use the blue gate on Reed Street for both crates.</p>
      </BottomSheet>
    </div>
  );
}
```

## Interaction and sizing

- Use the native dialog ref and `showModal()`. The visible heading names the sheet. Focus starts
  on the size button. Tab and Shift+Tab reach the close button, scrollable body and optional
  actions. Enter and Space activate buttons. Focus returns to the opener on dismissal.
- Drag the header up to expand. Drag down to collapse, then drag down again to dismiss.
  The body scrolls independently. The size button and Close provide the same choices without
  dragging. Translate `expandLabel`, `collapseLabel` and `closeLabel` together. Set
  `defaultExpanded` for a tall first view. The mounted sheet remembers the selected height.
  Control it with `expanded` and `onExpandedChange` when content beside the sheet must stay visible.
- Escape, backdrop activation, Close and downward dismissal request cancellation. Keep drafts
  mounted or store them by record above the sheet. Guard cancellation with `onCancel` and
  `preventDefault()` when needed. Only commit from an explicit save. Keep edits on failure.
- Set `--s2g-bottom-sheet-height` (normally `56dvb`), `--s2g-bottom-sheet-expanded-height`
  (available height less the top gap), `--s2g-bottom-sheet-padding` or `--s2g-dialog-width`
  locally. Leave room for the header and actions. On very short screens the whole sheet
  can scroll. The visual viewport adjusts placement above the keyboard. Use `viewport-fit=cover`
  for edge-to-edge pages so safe area insets are available. Reduced motion skips transitions.
