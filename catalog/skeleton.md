# Skeleton

Reserve space for text and images during the first load. Use the full theme or combine
`@slop2gether/theme/base.css` with `@slop2gether/theme/components/skeleton.css`.

## Match the final layout

Keep the same containers, gaps and typography in both states. Each text skeleton reserves one
line (`1lh`). Stack one per expected line and shorten the last bar to suggest a paragraph.
For images, match the final aspect ratio and width. Keep the placeholder until the image is
ready to display and provide a fallback on failure.

```html
<div data-s2g-theme="daylight">
  <p role="status">Loading article…</p>
  <div aria-busy="true">
    <span class="s2g-skeleton" data-variant="image" aria-hidden="true"></span>
    <p>
      <span class="s2g-skeleton" aria-hidden="true"></span>
      <span class="s2g-skeleton" aria-hidden="true" style="--s2g-skeleton-width: 65%"></span>
    </p>
  </div>
</div>
```

- **Loading** — Set `aria-busy="true"` on the updating container. Keep placeholders empty,
  hidden from assistive technology and out of the tab order. They pulse twice and stay still
  with reduced motion or forced colors.
- **Ready or failed** — Replace the placeholders with content or an error message, clear
  `aria-busy` and update any status text outside the busy container. Keep focus on the current
  control. During a refresh, keep existing content and controls in place.
- **Variable text** — Allow extra lines to wrap. If the line count varies, reserve the same
  minimum height on the loaded text to prevent short content from moving controls up.

## React

```tsx
import { Skeleton } from '@slop2gether/react/skeleton';

export function Caption({ text }: { text?: string }) {
  return (
    <div data-s2g-theme="keynote">
      <p aria-busy={text === undefined}>
        {text ?? <Skeleton style={{ '--s2g-skeleton-width': '12em' }} />}
      </p>
    </div>
  );
}
```

`Skeleton` renders an empty `aria-hidden` span. Its ref, styles and class name target that span.
Use `variant="text"` (default), `variant="image"` or `variant="avatar"`.

For a round profile picture, swap `<Skeleton variant="avatar" />` (HTML: `data-variant="avatar"`)
for [Avatar](avatar.md) beside the same text. Both use `--s2g-avatar-size` (default
`--s2g-space-10`) and `--s2g-avatar-radius` (default `--s2g-radius-pill`). Set these on their
shared parent to keep the size and shape consistent. Only the fill token below applies to avatars.

| Token                   | Default                                                  |
| ----------------------- | -------------------------------------------------------- |
| `--s2g-skeleton-width`  | `100%`, capped at the available width                    |
| `--s2g-skeleton-ratio`  | `16 / 9` for images                                      |
| `--s2g-skeleton-radius` | `--s2g-radius-xs` for text, `--s2g-radius-md` for images |
| `--s2g-skeleton-fill`   | `--s2g-border`                                           |
