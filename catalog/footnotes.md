# Footnotes

Use footnotes for sources, exceptions and asides that would interrupt a sentence. Keep warnings
and steps in the text. Use a [Tooltip](tooltip.md) to name a control and a
[Popover](popover.md) for links or a short form.

## HTML

Each reference links to a note and each note links back. This works without JavaScript.

```html
<div data-s2g-theme="daylight">
  <article class="s2g-prose">
    <p>
      The bell was recast in 1884.<sup class="s2g-footnote-reference"
        ><a id="recast-ref" href="#recast" aria-label="Note 1">1</a></sup
      >
    </p>
  </article>
  <section class="s2g-footnotes" id="notes" aria-labelledby="notes-heading">
    <h2 id="notes-heading">Notes</h2>
    <ol>
      <li id="recast">
        <div data-footnote-text>The parish accounts give the founder as Ellis Crane.</div>
        <a data-footnote-back href="#recast-ref" aria-label="Back to reference 1">↩&#xFE0E;</a>
      </li>
    </ol>
  </section>
</div>
<script type="module">
  import { connectFootnotes } from '@slop2gether/theme/components/footnotes.mjs';

  const disconnect = connectFootnotes(document.querySelector('#notes'));
</script>
```

With the script, a reference opens its note beside the text. Set `data-link-label` on the section
to translate “Go to notes”. Call `disconnect()` before removing the section.

## React

`Footnotes` wraps the text, numbers the references by the order of `notes` and adds the list.

```tsx
import { FootnoteReference, Footnotes, Prose } from '@slop2gether/react';

const notes = [{ id: 'recast', content: 'The parish accounts give the founder as Ellis Crane.' }];

export function BellHistory() {
  return (
    <Footnotes notes={notes}>
      <Prose>
        <p>
          The bell was recast in 1884.
          <FootnoteReference note="recast" />
        </p>
      </Prose>
    </Footnotes>
  );
}
```

- Order `notes` as they appear in the text and use each one once. To mention a note again, link
  to its `id`. A reference to an unknown note throws an error.
- IDs must be unique on the page. The reference gets the note ID followed by `-ref`.
- `content` accepts text, links and paragraphs. The opened note is a copy, so leave out controls
  that need event handlers.
- Set `heading` and `headingAs` to fit the page outline. Translate the accessible names and the
  link with `labels={{ reference, back, notes }}`.
- The ref, class and native attributes target the section with the list.

## Behavior

- Click, tap or press Enter on a reference to read the note there. The page keeps its position.
  The same reference, Escape or a tap elsewhere closes it. Escape returns focus to the reference.
- **Go to notes** jumps to the list. The arrow after a note returns to its reference. The target
  of either jump is highlighted.
- Opening a link in a new tab with a modifier key still works. In print the list follows the text.

## Local sizing

- `--s2g-footnotes-max-width` limits the list to the text column (default `none`).
- `--s2g-footnotes-gap` separates it from the text (default `var(--s2g-space-10)`).
- `--s2g-popover-width` sets the width of an opened note (default `20rem`).

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/footnotes.css` for
standalone use. For a sticky header, set `scroll-padding-top` on the page or place the text in a
[TableOfContents](table-of-contents.md) with its offset.
