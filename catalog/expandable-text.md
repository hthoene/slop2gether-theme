# ExpandableText

Preview a long plain-text description in a list or card. Keep essential instructions visible.
For links, controls or formatted sections use [Disclosure](disclosure.md).

Load the base and `components/expandable-text.css`. Give the paragraph a unique ID and reference
it from the button. Put the expand and collapse labels in separate spans in that order.

```html
<div data-s2g-theme="keynote">
  <div class="s2g-expandable-text" style="--s2g-expandable-text-lines: 2">
    <p id="studio">Choose a set of wooden letters. Ink the type and print your poster.</p>
    <button type="button" aria-controls="studio" aria-expanded="false" hidden>
      <span>Read more</span>
      <span>Show less</span>
    </button>
  </div>
</div>
```

```js
import { connectExpandableText } from '@slop2gether/theme/components/expandable-text.mjs';

const disconnect = connectExpandableText(document.querySelector('.s2g-expandable-text'));
```

- **Length** — Set `--s2g-expandable-text-lines` to a positive integer (default 3). The helper
  checks for overflow when the text, width or loaded fonts change. If the description fits,
  the button stays hidden. Without JavaScript the whole paragraph is visible.
- **Interaction** — Click, tap or press Enter or Space on the button to toggle the preview.
  The button reserves space for both labels and updates `aria-expanded`. The full text stays
  in the paragraph.
- **Locked preview** — Set `aria-disabled="true"` on the button to keep it focusable and
  preserve the current view. Remove the attribute to allow toggling again.
- **Cleanup** — Call `disconnect()` before removing the component to stop observing changes
  and restore the full paragraph.

## React

```tsx
import { ExpandableText } from '@slop2gether/react/expandable-text';

export function Studio({ description }: { description: string }) {
  return (
    <ExpandableText lines={2} expandLabel="Read description" collapseLabel="Show less">
      {description}
    </ExpandableText>
  );
}
```

Pass a string as the child. Line breaks are preserved. Translate both labels together.
Native attributes and the ref target the wrapper.

- **Search** — Pass a literal phrase or an array of terms to `highlightQuery` to mark matches
  in both the preview and the full text. As in [Highlight](highlight.md), matching ignores case.
  Add `ignoreAccents` to match “café” with “cafe”. Changing or clearing the query preserves
  the current expansion state.
- **Local state** — Omit `expanded` to start collapsed. Changing `lines` resets the preview.
- **Controlled state** — Pass `expanded` and `onExpandedChange` to manage the preview in a parent.
  The button requests the next boolean value. The text follows `expanded` even when `lines` changes.
  The callback also works in local mode and only runs on button activation.
- **Locked preview** — Set `aria-disabled` to `true` or `"true"` on `ExpandableText`. The button
  stays focusable. Clicks, taps, Enter and Space leave the text as it is and do not call
  `onExpandedChange`. The parent can still change `expanded`, for example with an “Expand all” button.
- **Multiple previews** — Keep expanded IDs in the parent. For each item, pass
  `expanded={expandedIds.has(item.id)}` and update its ID in `onExpandedChange`. Set all IDs or
  clear the set to expand or collapse the group. Text that fits has no visible toggle.
