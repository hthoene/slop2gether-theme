# TextDiff

Review two short text drafts in reading order. Matching lines share a row. A minus marks
removed text and a plus marks inserted text. A pair marks a revision. Below 38rem of
available width, show the earlier line directly above its replacement and show shared
text only once. Keep the date or version name with each change.

Load the base and `components/text-diff.css`, which imports [IconButton](icon-button.md).
This static excerpt shows one change. For navigation, add previous and next icon buttons
to the tools, move `aria-current` between changed rows, scroll the lines container to
that row and update the status. Keep focus on the initiating button.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-text-diff">
    <div class="s2g-text-diff-tools">
      <span role="status" aria-atomic="true">Changed · 1 of 1</span>
    </div>
    <div class="s2g-text-diff-head" aria-hidden="true">
      <strong>Programme</strong><strong>Rain plan</strong>
    </div>
    <div class="s2g-text-diff-lines" role="region" aria-label="Meeting point" tabindex="0">
      <div
        class="s2g-text-diff-row"
        role="group"
        aria-label="Changed"
        data-kind="changed"
        aria-current="true"
      >
        <div data-side="before">
          <span class="s2g-text-diff-number">1</span>
          <span class="s2g-text-diff-marker" aria-hidden="true">−</span>
          <div>
            <strong>Programme</strong><span dir="auto">Meet at the <del>pier.</del></span>
          </div>
        </div>
        <div data-side="after">
          <span class="s2g-text-diff-number">1</span>
          <span class="s2g-text-diff-marker" aria-hidden="true">+</span>
          <div>
            <strong>Rain plan</strong><span dir="auto">Meet at the <ins>market.</ins></span>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
```

For `data-kind="added"` or `data-kind="removed"`, replace the absent side with
`<div data-empty="true"></div>`. Omit the kind, markers' contents and edit tags for
unchanged rows. Set `--s2g-text-diff-height` to limit the scrolling area.

## React

```tsx
import { TextDiff } from '@slop2gether/react/text-diff';

export function MeetingPoint() {
  return (
    <TextDiff
      label="Meeting point"
      labels={{ before: 'Programme', after: 'Rain plan' }}
      before={'Sunday\nMeet at the pier.\nBring a stool.'}
      after={'Sunday\nMeet at the market.'}
    />
  );
}
```

Pass plain strings and an accessible name for the scrollable region. Override the
version names, navigation labels, status words, blank line label or `position(index, total)`
in `labels`. The first changed row is current. Tab to a button and press Enter or Space
to move with wraparound. Keep the viewer mounted in a [Dialog](dialog.md) to retain
the current row and scroll position across visits. Replacing either text resets navigation.

Comparison treats CRLF, CR and LF alike. It aligns the longest shared sequence of exact
lines, pairs intervening lines in order and marks the remaining additions or removals.
Revisions highlight the span between common leading and trailing words. Each differing
row counts once. Use for notes and other compact documents. Alignment time grows with
the product of the two line counts and the viewer renders every row.
