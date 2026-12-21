# Badge

Show a short, visible status or category beside the item it describes. Load the whole theme or
combine `@slop2gether/theme/base.css` with `@slop2gether/theme/components/badge.css`.

## List and detail labels

```html
<div data-s2g-theme="daylight">
  <p>Category <span class="s2g-badge">Product news</span></p>
  <ul>
    <li>April issue <span class="s2g-badge" data-variant="warning">In review</span></li>
    <li>March issue <span class="s2g-badge" data-variant="info">Scheduled</span></li>
  </ul>
</div>
```

## Table cells in React

```tsx
import { Badge } from '@slop2gether/react/badge';

export function Delivery({ sent }: { sent: boolean }) {
  return (
    <div data-s2g-theme="keynote">
      <table>
        <tbody>
          <tr>
            <th scope="row">February issue</th>
            <td>
              <Badge variant={sent ? 'success' : 'error'}>
                {sent ? 'Sent' : 'Delivery failed'}
              </Badge>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
```

- **Meaning** — Use `neutral` (default) for categories or drafts, `info` for progress, `success`
  for completion, `warning` for attention and `error` for failure. Supply a localized text string
  that makes sense without color. Status colors stay independent of the theme accent.
  Keep explanations and recovery steps in a Notice.
- **Keyboard** — The span is static and has no tab stop. Use a button for actions or a link for
  navigation. Native attributes and the forwarded ref target the span.
- **Layout** — Labels wrap even inside long words. Let rows grow and allow groups of badges to
  wrap. Override `--s2g-badge-padding`, `--s2g-badge-radius`, `--s2g-badge-color` or
  `--s2g-badge-background` locally. Keep text readable in both modes.
