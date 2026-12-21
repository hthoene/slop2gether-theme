# Typography

Choose the element from the document structure. Use a single page heading and nest section
headings in order. Change the visual variant to adjust emphasis while keeping that hierarchy.

```html
<section data-s2g-theme="daylight" style="display: grid; gap: var(--s2g-space-3)">
  <h2 class="s2g-typography" data-variant="title">Photography workshops</h2>
  <h3 class="s2g-typography" data-variant="heading">Night skies</h3>
  <p class="s2g-typography">Meet at the north pier just before sunset.</p>
  <p class="s2g-typography" data-variant="caption">Updated on 12 May</p>
</section>
```

- Use `title` for prominent headings and `heading` for compact headings. Both balance wrapped lines.
- Use `body` (default) for paragraphs. Reserve `caption` for supplementary details.
- All variants remove default margins and allow long words to wrap. Set spacing on the parent.
  For long articles, limit the reading column with `max-inline-size: 65ch`.
- The base stylesheet loads local Mona Sans with tabular figures. Keep the adjacent `fonts/`
  directory with its SIL Open Font License when copying the CSS. Set `--s2g-font-sans` on the
  theme container to use another family.
- Adjust the existing font size tokens locally. For example, set `--s2g-font-size-xl` on a title.
  The styles add no keyboard behavior or tab stops.

## React

```tsx
import { Typography } from '@slop2gether/react/typography';

<section>
  <Typography as="h2" variant="heading">
    Night skies
  </Typography>
  <Typography>Bring a tripod and a warm layer.</Typography>
  <Typography variant="caption">Updated on 12 May</Typography>
</section>;
```

`as` selects `h1` through `h6`, `p` (default), `span` or `small`. The ref and native attributes
target that element. Set `variant` independently of `as`. For standalone use, load
`@slop2gether/theme/base.css` and `@slop2gether/theme/components/typography.css`.
