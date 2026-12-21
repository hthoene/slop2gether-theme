# Card

Use a card for one topic with a heading, body and optional actions. Let the parent grid or
stack set the width. Load the theme or combine `base.css` and `components/card.css` with the
styles for any controls inside, such as [TextLink](text-link.md).

## HTML

Choose a heading level that fits the surrounding page. Use an `article` for a self-contained
item or a `div` for a visual group. Omit the actions wrapper when there are no actions.

```html
<div data-s2g-theme="keynote">
  <article class="s2g-card">
    <h2 class="s2g-card-title">Night photography workshop</h2>
    <div class="s2g-card-body">
      <p>Meet at the observatory on Friday at 8 pm. Bring a tripod.</p>
    </div>
    <div class="s2g-card-actions">
      <a class="s2g-text-link" href="/workshops/night-photography">View workshop details</a>
    </div>
  </article>
</div>
```

## React

`Card` renders a `div` and forwards its attributes and ref. Pass inline content as `heading`,
set `headingAs` to `h1` through `h6` (default `h2`) and supply the body as children. Pass one
control or a fragment of controls as `actions`.

```tsx
import { useState } from 'react';
import { Button, Card } from '@slop2gether/react';

export function Workshop() {
  const [saved, setSaved] = useState(false);
  return (
    <div data-s2g-theme="daylight">
      <Card
        heading="Night photography workshop"
        actions={
          <Button variant="primary" onClick={() => setSaved(!saved)}>
            {saved ? 'Remove from saved' : 'Save workshop'}
          </Button>
        }
      >
        <p>Meet at the observatory on Friday at 8 pm. Bring a tripod.</p>
      </Card>
    </div>
  );
}
```

## Behavior

- The card itself has no interactive state or tab stop. Use links for navigation and buttons
  for commands. Tab reaches each control in document order. Keep the whole card out of a link
  when it contains other controls.
- Text wraps, including long words. Actions wrap onto new lines and stay at the bottom of
  equal-height cards. Give wide media a maximum inline size of 100%.
- Override `--s2g-card-padding` (space 4), `--s2g-card-gap` (space 3), `--s2g-card-radius`
  (medium) or `--s2g-card-background` (raised surface) on the card or its parent.
