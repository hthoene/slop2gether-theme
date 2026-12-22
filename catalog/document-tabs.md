# DocumentTabs

Use for open files with independent edits and a user-defined order. Use [Tabs](tabs.md)
for a fixed set of views. Load `base.css` and `components/document-tabs.css`. The latter
includes [ActionMenu](action-menu.md) and [Dialog](dialog.md).

## HTML

```html
<div data-s2g-theme="daylight">
  <div class="s2g-document-tabs">
    <div class="s2g-document-bar">
      <div role="tablist" aria-label="Scripts">
        <div role="presentation">
          <button
            type="button"
            role="tab"
            id="cue-tab"
            aria-controls="cue-panel"
            aria-selected="true"
            aria-description="Unsaved changes"
            data-dirty="true"
          >
            <span>Foley.txt</span>
          </button>
          <button type="button" aria-label="Close Foley.txt">×</button>
        </div>
        <div role="presentation">
          <button
            type="button"
            role="tab"
            id="pier-tab"
            aria-controls="pier-panel"
            aria-selected="false"
            tabindex="-1"
          >
            <span>Pier 6.txt</span>
          </button>
          <button type="button" aria-label="Close Pier 6.txt" tabindex="-1">×</button>
        </div>
      </div>
      <div class="s2g-action-menu">
        <button
          class="s2g-button"
          type="button"
          aria-haspopup="menu"
          aria-expanded="false"
          aria-label="Switch or move document"
        >
          ⌄
        </button>
      </div>
    </div>
    <div role="tabpanel" id="cue-panel" aria-labelledby="cue-tab" tabindex="0">
      <textarea aria-label="Foley.txt">Hold the door creak under the first line.</textarea>
    </div>
    <div role="tabpanel" id="pier-panel" aria-labelledby="pier-tab" tabindex="0" hidden>
      <textarea aria-label="Pier 6.txt">Can you hear the bell?</textarea>
    </div>
    <span role="status"></span>
  </div>
</div>
```

This markup shows the initial state. Wire the following behavior in the application or
use the React implementation.

- On activation update `aria-selected`, both buttons' tab stops and the panels' `hidden`
  state together. Keep the selected pair in view. Call `tabNavigationTarget(tab, event)`
  from `@slop2gether/theme/components/tabs.mjs` for Left, Right, Home and End.
- Use the close button or press Delete on a tab. For a dirty file, show a modal dialog naming
  that file. Focus the safe action first. Only explicit discard may remove the draft.
  Escape and backdrop dismissal keep it open. After closing the active file, select its
  next neighbor or the previous file at the end. Keep the current selection on other closes.
- Drag a tab or press Control+Shift+Left or Right to move it. Respect text direction.
  Mark the insertion edge on the wrapper with `data-drop="before"` or `"after"`.
  Announce the resulting position in the status region. Provide separate move commands and
  the full list of names in the menu so touch users can reorder and reach offscreen files.
  Adjust the maximum width of each pair with `--s2g-document-tabs-max-width` (default 16rem).

## React

```tsx
import { useState } from 'react';
import { DocumentTabs } from '@slop2gether/react/document-tabs';
import { Textarea } from '@slop2gether/react/textarea';

export function ScriptEditor() {
  const [order, setOrder] = useState(['Foley.txt', 'Pier 6.txt']);
  const [active, setActive] = useState<string | undefined>(order[0]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  return (
    <DocumentTabs
      label="Scripts"
      value={active}
      onValueChange={setActive}
      onReorder={setOrder}
      onClose={(name, next) => {
        setOrder(order.filter((file) => file !== name));
        setActive(next);
        const remaining = { ...drafts };
        delete remaining[name];
        setDrafts(remaining);
      }}
      empty="No open scripts"
      items={order.map((name) => ({
        value: name,
        label: name,
        dirty: Boolean(drafts[name]),
        panel: (
          <Textarea
            aria-label={name}
            value={drafts[name] ?? ''}
            onChange={(event) => setDrafts({ ...drafts, [name]: event.currentTarget.value })}
          />
        ),
      }))}
    />
  );
}
```

Give each file a stable unique `value` and a distinct label. Panels stay mounted while hidden.
Apply the new order of values immediately. `onClose(value, next)` runs only after a clean
close or confirmed discard. Apply both updates there. The last close passes `undefined`
and focuses the empty state. `onValueChange` handles switching alone.

Keep saved text separately and derive `dirty` from the last successful save. Retain the draft
on failure. Offer Save in the editor so users can keep editing and save before closing.
The [gallery editor](../examples/gallery/DocumentTabs.example.tsx) saves in memory until reload.
Applications own persistence and protection on page exit.

Translate individual strings and formatters through `labels` (`unsaved`, `close(name)`,
`discardTitle(name)`, `discard`, `cancel`, `menu`, `earlier`, `later` and
`moved(name, position, total)`). Native attributes and the forwarded ref target the outer div.
