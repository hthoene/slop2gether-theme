# ResizablePanels

Use a splitter when people need to give more space to either of two related views, such as a
draft and its preview. Use [ResponsiveGrid](responsive-grid.md) for equal columns without resizing.

## HTML

```html
<div data-s2g-theme="keynote">
  <div class="s2g-resizable-panels" style="--s2g-panel-size: 45">
    <div id="draft" role="group" aria-label="Draft" tabindex="0">Draft content</div>
    <div class="s2g-panel-divider">
      <div
        role="separator"
        tabindex="0"
        aria-label="Draft"
        aria-controls="draft"
        aria-orientation="vertical"
        aria-valuemin="25"
        aria-valuemax="75"
        aria-valuenow="45"
        aria-valuetext="45%"
      ></div>
      <button
        type="button"
        class="s2g-button"
        aria-label="Hide preview"
        title="Hide preview"
        aria-controls="preview"
        aria-expanded="true"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M9 5l7 7-7 7" />
        </svg>
      </button>
      <button
        type="button"
        class="s2g-button"
        aria-label="Reset panel sizes"
        title="Reset panel sizes"
        aria-controls="draft"
        aria-disabled="true"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M3 4v6h6 M3 10a9 9 0 1 1 2 8" />
        </svg>
      </button>
    </div>
    <div id="preview" role="group" aria-label="Preview" tabindex="0">Preview content</div>
  </div>
</div>
```

With CSS alone, supply the following behavior in the application. Give the first panel a unique
ID and name the separator after it. Keep both panels focusable so each can scroll independently.

- Set `--s2g-panel-size` and `aria-valuenow` to the first panel's whole percentage of the space
  excluding the separator. Update `aria-valuetext` with the percentage. Use the same
  limits for dragging, keyboard controls, `aria-valuemin` and `aria-valuemax` (25 and 75 by default).
  If a panel can shrink to zero, set `hidden` on it while collapsed.
- Use pointer capture for mouse, touch and pen drags. Apply the movement relative to the combined
  panel width. In right-to-left layouts the first panel is on the right and grows to the left.
- Left and Right move a vertical separator in the indicated direction by five percentage points.
  Home and End set the first panel to its minimum and maximum. Leave Tab free to move focus.
- To collapse a panel, target its ID with a button beside the separator. Use a right chevron for
  the second panel or a left chevron for the first. CSS adjusts it for direction and stacking.
  Keep the button focused, set `aria-expanded="false"`, change its name and title to "Show preview",
  and set `hidden` on the panel and separator. Remove the reset button while collapsed. Reverse
  these changes to reopen. Keep both panels mounted and leave `--s2g-panel-size` unchanged.
- For unsaved edits in a collapsed panel, set `data-dirty="true"` on the toggle to show a dot.
  For errors, append `<span class="s2g-panel-error" aria-hidden="true">!</span>` after the chevron.
  Include each active message in the button title and `aria-description`, for example
  "Unsaved changes. Enter a preview title." Keep the action name unchanged. Remove each hint
  and marker when its condition clears and both when the panel opens.
- To offer reset, place a button beside the separator in `.s2g-panel-divider`. On activation,
  restore the initial percentage within the current limits without replacing either panel. Keep the
  button focusable, set `aria-disabled="true"` at the target and ignore activation there. Omit
  the wrapper when neither button is needed.
- To lock the layout, mark the separator and its buttons with `aria-disabled="true"`. End any
  drag, release pointer capture and ignore layout actions. Keep the controls focusable.
- Below 480 CSS pixels of container width, switch `aria-orientation` to `horizontal` to stack the
  same panels. Use height and vertical movement for dragging, and Up and Down for the arrow keys.
  Preserve focus, content and the percentage across layout changes.

## React

```tsx
import { ResizablePanels } from '@slop2gether/react/resizable-panels';

<ResizablePanels
  firstLabel="Draft"
  secondLabel="Preview"
  collapsible={{ panel: 'second', collapseLabel: 'Hide preview', expandLabel: 'Show preview' }}
  resetLabel="Reset panel sizes"
  defaultSize={45}
  minSize={40}
  maxSize={60}
>
  <textarea aria-label="Draft text" />
  <p>Preview content</p>
</ResizablePanels>;
```

Pass two children in reading order. React handles dragging, keyboard controls and container
resizing. The initial `defaultSize` is 50. For controlled use, pass `size` and update it from
`onSizeChange`, which receives the first panel's percentage. Set `stackBelow` to adjust the
breakpoint in pixels. The ref and native attributes target the outer div except for `aria-disabled`.

Set `aria-disabled` to `true` or `"true"` to lock the separator, reset and collapse or expand
buttons. Locking ends an active drag at the current percentage. The controls remain focusable,
the panels still stack and their contents remain interactive.

Set `collapsible.panel` to `'first'` or `'second'` and supply localized action labels to offer a
toggle. Tab from the separator and press Enter or Space to hide the panel. Activate the same button
again to restore the current split and edits, even after stacking. Toggling leaves `size` and
`onSizeChange` alone. At 0% or 100% use the separator to resize instead. The toggle appears only
when both panels have space in the split.

Set `collapsible.dirty` when the panel's values differ from their saved versions. The button to
reopen the panel shows a dot and announces `collapsible.unsavedLabel` (default "Unsaved changes")
before any error. Clear the flag after saving or reverting the edits.

Set `collapsible.error` to a localized message from the same validation state as the field.
Only the button to reopen the panel shows the marker and exposes the message to screen readers.
Pass `null` or omit the option once valid. Keep the inline error next to the field when open.

An [ErrorSummary](error-summary.md) link reopens the panel containing the invalid field and
focuses it without discarding edits. If the separator hid the panel at 0% or 100%, the link
requests the last split with both panels visible (initially 50%), subject to the current limits.

Pass `resetLabel` to show the reset button and give it a localized name. Tab to
the reset button and press Enter or Space, or tap it. Reset restores the first rendered percentage
(from `size` or `defaultSize`) within the current limits. Changes to `size` do not move this target.
Like dragging, reset calls `onSizeChange` only for a different percentage and leaves both panels
mounted.

Set `minSize` (default 25) and `maxSize` (default 75) on each splitter to limit the first panel.
For example, `maxSize={60}` reserves at least 40% for the second panel, even when stacked. React
rounds limits to whole percentages from 0 to 100 and treats a maximum below the minimum as equal
to the minimum. The range applies to `defaultSize`, `size` and all user changes.

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/resizable-panels.css`.
Override `--s2g-panels-height` (12rem) and `--s2g-panels-stacked-height` (23rem) locally to
fit the content. Keep padding inside each panel's content so the split stays proportional.

Set `--s2g-panel-divider-size` (default `var(--s2g-control-height)`) to change the space between
the panels. In a dense workspace, use `1px` for a plain line. The draggable area then overlaps both
panels by a few pixels. This applies to separators without collapse or reset buttons, which need
the full width.
