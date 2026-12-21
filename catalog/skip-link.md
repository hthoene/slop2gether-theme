# SkipLink

Place the link first in the page's tab order, before repeated navigation. Name the destination
in the link text. Match its fragment to a unique, visible target in the same document.

```html
<div data-s2g-theme="keynote">
  <a class="s2g-skip-link" href="#content">Skip to main content</a>
  <nav aria-label="Site">
    <a href="/">Home</a>
    <a href="/projects">Projects</a>
  </nav>
  <main id="content" tabindex="-1">
    <h1>Project notes</h1>
    <label>Notes <textarea name="notes"></textarea></label>
  </main>
</div>
```

- Tab reveals the link above the page without moving the layout. Tab again to hide it and
  continue through navigation, or press Enter to move focus to the target.
- Use `tabindex="-1"` on the main landmark or heading so it accepts focus without adding a tab
  stop. Keep the target outline visible. The next Tab reaches the first control in or after it.
  Preserve native fragment navigation, including when using a router.
- Keep the main skip route available. If another destination is temporarily unavailable,
  omit `href`, set `role="link"`, `tabindex="0"` and `aria-disabled="true"`, and suppress
  click actions. The link still appears on focus. ARIA alone does not prevent navigation.
- Keep the fixed link outside clipped or transformed containers. Adjust `--s2g-skip-link-inset`
  for spacing and `--s2g-skip-link-layer` to clear sticky headers. Give the target a matching
  `scroll-margin-block-start` if a header would cover it.

## React

```tsx
import { SkipLink } from '@slop2gether/react/skip-link';

<>
  <SkipLink href="#content" style={{ '--s2g-skip-link-inset': '1rem' }}>
    Skip to main content
  </SkipLink>
  <nav aria-label="Site">
    <a href="/">Home</a>
    <a href="/projects">Projects</a>
  </nav>
  <main id="content" tabIndex={-1}>
    <h1>Project notes</h1>
    <label>
      Notes <textarea name="notes" />
    </label>
  </main>
</>;
```

With `aria-disabled={true}` or `aria-disabled="true"`, `SkipLink` removes the fragment link's
`href` and blocks click handlers. Tab still reveals the link and Enter leaves focus on it.
Pass `false` or `"false"` to restore the destination and handlers.

The ref and native attributes target the anchor. Load `@slop2gether/theme/base.css` and
`@slop2gether/theme/components/skip-link.css` for standalone use.
