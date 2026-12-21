# ArticleHeader

Open a report or magazine story inside an `article`. Name the subject in the headline and use
the opening paragraph to add a detail readers would miss from the headline alone. Credit the
author and show the publication date together. Use [PageHeader](page-header.md) for a page with
actions or [Section](section.md) for a topic within the story.

```html
<article data-s2g-theme="daylight">
  <header class="s2g-article-header">
    <h1 class="s2g-typography" data-variant="title">On Gull Island, the post runs at low tide</h1>
    <p class="s2g-article-header-intro">
      I joined Nell Ward on her morning round. We had 38 letters, a box of violin strings and 47
      minutes before the sea covered the causeway.
    </p>
    <p class="s2g-article-header-meta">
      <span>By Tessa Reed</span>
      <time datetime="2026-11-12">12 November 2026</time>
    </p>
  </header>
</article>
```

Choose the [Typography](typography.md) heading level from the document outline. Keep the
visible date in the reader’s language and give `time` a matching machine-readable value.
The date moves to its own line when space runs short. Avoid manual line breaks.
The header adds no tab stops. If an author profile is available, link the name with
`rel="author"` and keep the link in the normal tab order.

## Local sizing

Set these properties on the header or an ancestor in either mode.

- `--s2g-article-header-max-width` limits the reading width (default `42rem`).
- `--s2g-article-header-title-size` overrides the headline size, which scales with the
  header width from `var(--s2g-font-size-xl)` to `3rem`.
- `--s2g-article-header-gap` separates the three rows (default `var(--s2g-space-4)`).

## React

Pass inline content to `heading`, `intro` and `byline`, including any localized author prefix.
`headingAs` accepts `h1` through `h6` and defaults to `h1`. Native attributes and the ref
target the `header`.

```tsx
import { ArticleHeader } from '@slop2gether/react/article-header';

<article>
  <ArticleHeader
    heading="On Gull Island, the post runs at low tide"
    intro="We had 38 letters, a box of violin strings and 47 minutes before the sea covered the causeway."
    byline="By Tessa Reed"
    dateTime="2026-11-12"
    dateLabel="12 November 2026"
    style={{ '--s2g-article-header-max-width': '36rem' }}
  />
</article>;
```

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/article-header.css`.
The latter imports the typography styles.
