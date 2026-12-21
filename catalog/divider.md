# Divider

Separate groups of related content. Load `@slop2gether/theme/base.css` and
`@slop2gether/theme/components/divider.css` or the whole theme.

## HTML

```html
<div data-s2g-theme="daylight" style="display: grid; gap: var(--s2g-space-3)">
  <strong>Studio notes</strong>
  <hr class="s2g-divider" />
  <div style="display: flex; gap: var(--s2g-space-3)">
    <span>128 opens</span>
    <div class="s2g-divider" role="separator" aria-orientation="vertical"></div>
    <span>32 clicks</span>
  </div>
  <div class="s2g-divider" role="separator" aria-label="Top links">Top links</div>
  <span>Workshop dates</span>
</div>
```

- Use a native `hr` for a plain horizontal break. For a labeled separator, keep the accessible
  name identical to the visible text. Short labels work best. Long words can wrap.
- Place vertical lines between items in one flex row or in an auto-sized grid column. The line
  stretches to the row height. Set spacing with the parent's gap and adjust the line color
  locally with `--s2g-divider-color`. It defaults to `--s2g-border`. Use `--s2g-border-strong`
  for more contrast.
- Separators are static and take no keyboard focus. Use `aria-hidden="true"` for purely
  decorative lines. Use a heading when readers need to navigate to a section.

## React

```tsx
import { Divider } from '@slop2gether/react/divider';

<Divider />;
<Divider label="Top links" />;
<Divider orientation="vertical" />;
```

The ref and native attributes target a `div` with `role="separator"`. Orientation defaults to
`horizontal`. Only horizontal dividers accept `label`, which also supplies the accessible name.
