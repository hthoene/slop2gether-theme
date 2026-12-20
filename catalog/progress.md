# Progress

Use a native `progress` element for a task that takes time. Load the whole theme or combine
`@slop2gether/theme/base.css` with `@slop2gether/theme/components/progress.css`.

## Known and unknown totals

Give each bar a visible label with a unique matching ID. Keep the current count or status next
to the bar so it remains readable at narrow widths and without motion.

```html
<div data-s2g-theme="daylight">
  <label for="upload">File upload</label>
  <span>6 of 10</span>
  <progress class="s2g-progress" id="upload" value="6" max="10"></progress>

  <label for="scan">Scanning files…</label>
  <progress class="s2g-progress" id="scan"></progress>
</div>
```

- **Determinate** — Set a positive `max` (default 1) and a `value` from zero through that maximum.
  Zero means the task has yet to advance. Update the visible count from the same data.
- **Indeterminate** — Omit `value` while the total is unknown. The stripes stay still when the
  user prefers reduced motion. Set `value` and `max` when reliable numbers become available.
- **Keyboard and announcements** — Leave focus in place. The bar has no tab stop. Let the browser
  expose progress to assistive technology. For important milestones such as completion, update
  a separate persistent `role="status"` region. Avoid announcing every increment.

## React

```tsx
import { Progress } from '@slop2gether/react/progress';

export function FileScan({ percent }: { percent?: number }) {
  return (
    <div data-s2g-theme="keynote">
      <label>
        File scan
        <Progress value={percent} max={100} />
      </label>
      <span>{percent === undefined ? 'Scanning…' : `${percent}%`}</span>
    </div>
  );
}
```

Native attributes, styles and the forwarded ref target the bar. It fills the available width.
Override `--s2g-progress-height` (default `--s2g-space-2`), `--s2g-progress-track` (default
`--s2g-border-strong`) or `--s2g-progress-fill` (default `--s2g-accent-text`) on the bar or
its container. Keep the fill distinct from the track in both modes.
