# SourceReference

Tie a statement to the passage that supports it. The number opens the passage beside the text, so
checking takes one press and keeps the reading position. A statement without a source says so.
[AssistantAnswer](assistant-answer.md) creates these references from its text. For notes and sources in
an article use [Footnotes](footnotes.md).

## React

```tsx
import { SourceReference } from '@slop2gether/react';

export function Finding() {
  return (
    <p>
      The top shelf{' '}
      <SourceReference
        number={1}
        source={{
          id: 'log-41',
          title: 'Kiln log, firing 41',
          place: 'Remarks',
          quote: 'Top shelf reached cone 6 bent flat.',
        }}
      >
        got hotter than the bottom
      </SourceReference>
      . It <SourceReference>may need new elements</SourceReference>.
    </p>
  );
}
```

- Wrap only the words that the passage supports.
- Give `quote` word for word. People notice a misread source when both stand together.
- Leave out `source` for a statement without one. Its mark is text, not only a style.
- `href` links to the passage. `onOpen` shows it inside your project. Set `openLabel` to name the
  destination, such as “Show in the papers”.

## Behavior

- Tab to the number and press Enter or Space. Escape or a press elsewhere closes the passage and
  returns focus. The statement is highlighted while its passage is open.
- The number is small, its touch area is larger.
- Set `--s2g-popover-width` to change the width of the passage (default `20rem`).

## HTML

```html
<p data-s2g-theme="daylight">
  The top shelf
  <span class="s2g-source-reference">
    <span class="s2g-source-statement">got hotter than the bottom</span>
    <button type="button" popovertarget="log-41" aria-label="Source 1: Kiln log">1</button>
    <span
      class="s2g-popover s2g-source-passage"
      id="log-41"
      popover
      role="group"
      aria-label="Source 1: Kiln log"
    >
      <span class="s2g-source-title"><strong>Kiln log, firing 41</strong></span>
      <q class="s2g-source-quote">Top shelf reached cone 6 bent flat.</q>
    </span>
  </span>
</p>
```

For a missing source set `data-missing` on the outer element and write “No source” in the button.
Call `connectPopover(button, passage)` from `@slop2gether/theme/components/popover.mjs` to place the
passage beside the number.

## Background

[NN/g](https://www.nngroup.com/articles/explainable-ai/) recommends placing a source directly beside
the claim it supports, with a meaningful label, and saying that sources need checking. It also reports
that people rarely open them, which is why the quote needs no further page.
