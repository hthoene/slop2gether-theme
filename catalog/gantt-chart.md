# GanttChart

Plan up to a month of work on a shared day scale. Compare overlapping tasks and
mark single dates with diamonds. Flag early starts and compare proposed dates
before moving dependent tasks together. Use [ResourceView](resource-view.md) to compare
bookings within a day or [MonthView](month-view.md) for a calendar grid.

## HTML

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/gantt-chart.css`.
Set `--s2g-gantt-days` to the number of dates including both endpoints. Keep the date
and duration in each summary, including when a narrow container stacks the chart.

```html
<div data-s2g-theme="keynote">
  <section class="s2g-gantt-chart" aria-label="Print installation" style="--s2g-gantt-days: 3">
    <div>
      <strong>4–6 May 2027</strong>
      <span aria-hidden="true">
        <span><small>Tue</small><b>4</b></span>
        <span><small>Wed</small><b>5</b></span>
        <span><small>Thu</small><b>6</b></span>
      </span>
    </div>
    <details>
      <summary>
        <span aria-live="polite" aria-atomic="true">
          <strong>Hang prints</strong>
          <span>4–5 May · 2 days</span>
        </span>
        <span aria-hidden="true">
          <span style="grid-column: 1 / span 2"><span></span></span>
        </span>
      </summary>
      <div role="group" aria-label="Hang prints">
        <span>
          <button type="button" class="s2g-button" aria-label="Move one day earlier" disabled>
            ‹
          </button>
          Start
          <button type="button" class="s2g-button" aria-label="Move one day later">›</button>
        </span>
        <span>
          <button type="button" class="s2g-button" aria-label="Shorten by one day">−</button>
          Duration
          <button type="button" class="s2g-button" aria-label="Extend by one day">+</button>
        </span>
      </div>
    </details>
  </section>
</div>
```

Position each bar by its one-based start column and day span. For a milestone use
`<span data-milestone style="grid-column: 3"></span>`, print “6 May · Milestone” and
omit the duration controls. Connect the buttons and drag handlers in your application.
Keep dates, grid positions and disabled states in sync. The inner span marks the resize handle.

For a dependent task, append two spans after the duration inside the live region,
for example `<span>After Hang prints</span>` and `<span>Earliest 6 May</span>`.
If the start is too early, use `<span data-conflict>Conflict · Earliest 6 May</span>`.
List direct successors in a paragraph after the controls inside the predecessor's details.

For batch changes, append a `footer` to the section after the rows. Include a table
with column headers for affected work, current dates and proposed dates. Give each
affected item a row header and two date cells. Keep both ranges visible at narrow
widths. Mark proposed cells beyond the window with `data-overflow`, explain the
limit in a `span` with `role="status"` and disable the entire apply button.

## React

```tsx
import { useState } from 'react';
import { GanttChart, type GanttChartItem } from '@slop2gether/react/gantt-chart';

function PrintInstallation() {
  const [items, setItems] = useState<GanttChartItem[]>([
    { id: 'hang', title: 'Hang prints', start: '2027-05-04', duration: 2 },
    { id: 'open', title: 'Preview', start: '2027-05-06', duration: 0, dependsOn: ['hang'] },
  ]);
  return (
    <GanttChart
      label="Print installation"
      start="2027-05-04"
      end="2027-05-07"
      items={items}
      onReschedule={setItems}
      onItemChange={(next) => setItems(items.map((item) => (item.id === next.id ? next : item)))}
    />
  );
}
```

- Supply a window of 1–31 calendar days and ordered `GanttChartItem` records with stable,
  unique IDs. Dates are `YYYY-MM-DD`. A duration of zero marks a milestone. Positive
  integers count consecutive days including the start and weekends. Invalid dates,
  durations and items outside the window raise a `RangeError`.
- Set `dependsOn` to an array of predecessor IDs in the same chart. Item order only
  controls display. Duplicate item IDs, missing predecessors and cycles raise a `RangeError`.
  Unlinked tasks can overlap freely.
- A task releases its successors the day after its last day. A milestone releases them
  on its own date. The latest release sets the earliest start. Each release includes
  delays from earlier links in the chain, even beyond the displayed window. An early
  start shows a conflict. Dates and bars stay where scheduled.
- Pass `onReschedule` to preview all conflicting items at their earliest valid starts.
  In the example, extend Hang prints by one day to see the new preview date.
  Applying calls `onReschedule` once with the complete ordered schedule, preserving
  durations and all unaffected items. Save the previous array for one-step undo.
  No batch can be applied during a drag or if even one proposed date falls outside
  the window. Adjust the dates or extend the window to fit the complete plan.
- Click or tap a row, or Tab to it and press Enter or Space. Use the start and duration
  buttons to adjust one day at a time. Moving preserves duration. Resizing keeps the
  start fixed and stops at one day. Milestones can only move.
- Drag a bar or diamond to move it. Drag the bar's end handle to resize. Escape cancels
  the preview. Dependencies update during the drag and on undo.
  `onItemChange` receives the updated item once on release or each button
  activation. The application owns the schedule, dependencies, persistence and undo.
- Set `locale` (from `LanguageProvider`, else `en-GB`) for dates and day counts. Translate `labels` keys
  `milestone`, `start`, `duration`, `earlier`, `later`, `shorter`, `longer`, `after`, `next`,
  `earliest`, `conflict`, `affected`, `current`, `proposed`, `apply` and `blocked` as needed.
  The required end date follows `blocked`.
  Dense scales skip some day numbers. Each row always gives the full range.
- Native attributes and the ref target the section. Adjust `--s2g-gantt-label-width`
  (default `16rem`, capped at 40%) and `--s2g-gantt-bar` (default `--s2g-accent`).
  Keep the handle in `--s2g-on-accent` legible against the bar.
