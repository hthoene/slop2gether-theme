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
  The same button updates its label and `aria-expanded`. The full text stays in the paragraph.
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

Pass a string as the child. Line breaks are preserved. Set `lines` to override the CSS default. Changing this prop returns
to the preview. Translate both labels together. Native attributes and the ref target the wrapper.
