# ResponsiveGrid

Use one direct child per item. Keep each label, control and message together in a
[FormField](form-field.md). For records with column headers, use a [DataTable](data-table.md).

```html
<div data-s2g-theme="daylight">
  <div class="s2g-responsive-grid">
    <article class="s2g-card">
      <h2 class="s2g-card-title">Venue</h2>
      <div class="s2g-card-body">North Pier Studio</div>
    </article>
    <article class="s2g-card">
      <h2 class="s2g-card-title">Contact</h2>
      <div class="s2g-card-body">workshops@northpier.example.com</div>
    </article>
  </div>
</div>
```

Columns share the grid's own width equally. Empty columns collapse. Below the preferred
minimum, one column shrinks to fit. Long words wrap. Give wide media a maximum inline size
of 100%. The grid adds no tab stops or keyboard commands. Keep children in reading order
so focus follows the same sequence when rows wrap.

## Local sizing

Set these properties on the grid or an ancestor in either theme:

- `--s2g-grid-min-width` sets the preferred minimum column width (default `16rem`).
- `--s2g-grid-gap` accepts one spacing value for both axes (default `var(--s2g-space-4)`)
  or two values for row and column gaps, respectively.

```css
.registration .s2g-responsive-grid {
  --s2g-grid-min-width: 12rem;
  --s2g-grid-gap: var(--s2g-space-3) var(--s2g-space-4);
}
```

## React

`ResponsiveGrid` forwards native attributes and the ref to its `div`.

```tsx
import { FormField, ResponsiveGrid, TextField } from '@slop2gether/react';

<ResponsiveGrid style={{ '--s2g-grid-min-width': '12rem', '--s2g-grid-gap': 'var(--s2g-space-3)' }}>
  <FormField label="Name">
    <TextField name="name" autoComplete="name" />
  </FormField>
  <FormField label="Email">
    <TextField name="email" type="email" autoComplete="email" />
  </FormField>
</ResponsiveGrid>;
```

For standalone use, load `@slop2gether/theme/base.css` and
`@slop2gether/theme/components/responsive-grid.css` plus the styles for the children.
