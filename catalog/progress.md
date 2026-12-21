# Progress

Use a native `progress` element for a task that takes time. Load the whole theme or combine
`@slop2gether/theme/base.css` with `@slop2gether/theme/components/progress.css`.

## Known and unknown totals

Wrap each bar in a visible label. Keep the task name stable and link a custom count or status as a
description so it stays out of the accessible name.

```html
<div data-s2g-theme="daylight">
  <label class="s2g-progress-label">
    <span>File upload</span>
    <strong id="upload-count" aria-hidden="true"><bdi>6 of 10</bdi></strong>
    <progress class="s2g-progress" value="6" max="10" aria-describedby="upload-count"></progress>
  </label>

  <label class="s2g-progress-label">
    <span>File scan</span>
    <strong id="scan-status" aria-hidden="true"><bdi>Scanning…</bdi></strong>
    <progress class="s2g-progress" aria-describedby="scan-status"></progress>
  </label>
</div>
```

- **Determinate** — Set a positive `max` (default 1) and a `value` from zero through that maximum.
  Zero means the task has yet to advance. Update the visible count with the value.
- **Indeterminate** — Omit `value` while the total is unknown. The stripes stay still when the
  user prefers reduced motion. Give each status a unique ID. Set the value and replace the
  status with a count when reliable numbers become available.
- **Keyboard and announcements** — Leave focus in place. The bar has no tab stop. Let the browser
  expose progress to assistive technology. For important milestones such as completion, update
  a separate persistent `role="status"` region. Avoid announcing every increment.

## React

```tsx
import { Progress } from '@slop2gether/react/progress';

export function FileScan({ scanned }: { scanned?: number }) {
  return (
    <div data-s2g-theme="keynote">
      <Progress
        label="File scan"
        value={scanned}
        max={10}
        formatValue={(value, max) => `${value} of ${max}`}
        indeterminateLabel="Scanning…"
      />
    </div>
  );
}
```

With `label`, the bar shows a rounded percentage by default. Use `formatValue(value, max)` for a
localized reading. The formatter receives the value within the native range. Its output also
describes the bar. Without a value,
`indeterminateLabel` (default “In progress”) supplies the visible status and accessible description.
Omit `label` to render just the native bar and provide your own associated label.

Native attributes, styles and the forwarded ref target the bar. It fills the available width.
Override `--s2g-progress-height` (default `--s2g-space-2`), `--s2g-progress-track` (default
`--s2g-border-strong`) or `--s2g-progress-fill` (default `--s2g-accent-text`) on the bar or
its container. Keep the fill distinct from the track in both modes.
