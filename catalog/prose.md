# Prose

Use a single reading column for an article, guide or other continuous text. Use
[Typography](typography.md) for individual labels and headings outside the column.

```html
<div data-s2g-theme="daylight">
  <article class="s2g-prose">
    <h1>Record a minute at the ferry steps</h1>
    <p>Start when the boat leaves. Keep listening for the wake after the engine fades.</p>
    <h2>Listen again</h2>
    <ol>
      <li>Write down the first sound you hear after the boat leaves.</li>
      <li>Replay the minute with headphones. What did you miss?</li>
    </ol>
    <p>Compare your notes with the <a href="/recordings/pier">pier recordings</a>.</p>
    <p role="note">Timing starts when the stern clears the landing.</p>
  </article>
</div>
```

- Place headings, paragraphs and ordered or unordered lists directly inside the column.
  Choose heading levels in document order. A heading at the start gets title emphasis.
  Later headings sit closer to the text they introduce. Nest sublists inside list items.
- Place a `blockquote` with paragraphs or lists directly inside the column for a quoted passage.
  Use [Quotation](quotation.md) when it needs an attribution.
- Let people write this markup in [RichTextEditor](rich-text-editor.md).
- Use a paragraph with `role="note"` for a short annotation or an `aside` with paragraphs
  for a longer tangent. Keep essential instructions in the main text.
- Place a [Figure](figure.md), chart or [DataTable](data-table.md) directly inside the column,
  next to the paragraph it supports. For wide charts, raise `--s2g-prose-max-width` and keep
  the text narrow with `--s2g-prose-text-width`.
- Plain links with an `href` and no class share [TextLink](text-link.md) styles. Use
  descriptive link text. Tab moves to each link and Enter follows it. The column adds no
  keyboard handlers or tab stops.

## Local sizing

The column centers itself within the available space. Leave page gutters to the parent.
Set these properties on the column or an ancestor in either mode.

- `--s2g-prose-max-width` limits the line length (default `56ch`). Check the result with your
  own language and font. Aim for roughly 65 characters on wide screens.
- `--s2g-prose-text-width` limits headings, paragraphs and lists alone (default `none`), so figures
  and tables can use the full column.
- `--s2g-prose-font-size` sets the body size (default `var(--s2g-font-size-lg)`).
- `--s2g-prose-line-height` controls leading (default `1.6`). Use a unitless value of at least 1.5.
- `--s2g-prose-gap` separates body blocks (default `var(--s2g-space-4)`).
- `--s2g-prose-heading-gap` adds space before later headings (default `var(--s2g-space-8)`).

## React

```tsx
import { Prose } from '@slop2gether/react/prose';

<Prose as="section" style={{ '--s2g-prose-max-width': '50ch' }}>
  <h2>Listen again</h2>
  <p>Which sounds disappear as the boat pulls away?</p>
  <ul>
    <li>Follow the engine until it fades.</li>
    <li>Listen for the wake against the steps.</li>
  </ul>
  <p>
    Compare your notes with the <a href="/recordings/pier">pier recordings</a>.
  </p>
  <p role="note">Timing starts when the stern clears the landing.</p>
</Prose>;
```

Use `article` (default) for an independent piece, `as="section"` for a titled part of a page
or `as="div"` inside an existing article. Native attributes and the ref target that element.
Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/prose.css` for standalone
use. The latter imports TextLink styles.
