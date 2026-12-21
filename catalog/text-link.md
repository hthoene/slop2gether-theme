# TextLink

Use a native link in running text to navigate to a destination. Use a [Button](button.md) for
actions such as saving a draft.

```html
<div data-s2g-theme="daylight">
  <p>Read the <a class="s2g-text-link" href="/shipping">shipping policy</a> before ordering.</p>
</div>
```

- Provide a real `href` and name the destination in the link text. Keep the link inline so long
  words and URLs can wrap with the paragraph.
- Links stay underlined, including after a visit. Hover thickens the underline without moving
  the text. Reduced motion makes the change immediate.
- Tab or Shift+Tab moves focus and shows an outline. Enter follows the link. Leave keyboard
  handling, modified clicks and the context menu to the browser.

## React

```tsx
import { TextLink } from '@slop2gether/react/text-link';

<p>
  Read the <TextLink href="/shipping">shipping policy</TextLink> before ordering.
</p>;
```

The ref and native attributes target the anchor. Override `--s2g-text-link-color` locally for
a different text and underline color with sufficient contrast in both modes. For standalone
use, load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/text-link.css`.
