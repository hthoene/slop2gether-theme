# LiveReport

Cover an event while it happens. Readers arrive at different times, so start with the state of things
and add entries above the earlier ones. New entries wait behind a button. The text someone is
reading never moves on its own. Use [ActivityTimeline](activity-timeline.md) for a log of actions
in an app and [MilestoneTimeline](milestone-timeline.md) for a finished history.

```html
<div data-s2g-theme="daylight" lang="en">
  <section class="s2g-live-report" id="crane" aria-label="Report">
    <div class="s2g-live-report-summary">
      <h2>What we know</h2>
      <ul>
        <li>The gate is still open. The pond has lost about a metre of water.</li>
        <li>The footpath along the mill is closed until the crane has left.</li>
      </ul>
    </div>
    <div class="s2g-live-report-status">
      <p>Latest entry 14.20</p>
      <button class="s2g-button" type="button" hidden>Show new entries</button>
      <span role="status"></span>
    </div>
    <ol role="list">
      <li tabindex="-1" id="crane-1420">
        <time datetime="2027-03-02T14:20+00:00">14.20</time>
        <div>
          <h3>The crane has arrived</h3>
          <p>It took the lane backwards, with someone walking behind it.</p>
        </div>
      </li>
      <li tabindex="-1" id="crane-1345">
        <time datetime="2027-03-02T13:45+00:00">13.45</time>
        <div><p>The divers are out of the water and having soup.</p></div>
      </li>
    </ol>
  </section>
</div>
<script type="module">
  import { connectLiveReport } from '@slop2gether/theme/components/live-report.mjs';

  const disconnect = connectLiveReport(document.querySelector('#crane'));
</script>
```

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/live-report.css`. Insert each new
`li` at the start of the list with the `hidden` attribute. The script counts it, offers the button and
removes the attribute when the reader asks. Call `disconnect()` before removing the report.
Without the script, leave out `hidden` and the button.

- **Summary** — Write what someone needs who arrives now, in a few sentences. Rewrite it as things
  change instead of adding to it. Link to the entries that carry the evidence.
- **Entries** — Give important ones a headline. Leave it out for a short observation. State a time in
  each entry and correct an earlier one with a dated [CorrectionNote](correction-note.md).
- **Waiting entries** — The status row keeps its height and stays in view while the report scrolls. It
  announces the number politely. The button shows all of them and moves focus to the newest.
- **Page header** — For a sticky header, set `--s2g-live-report-offset` to its height.
- **On a card** — The status row covers the entries that scroll below it. Set
  `--s2g-live-report-background` to the surface around the report (default `var(--s2g-page)`).
- **After the event** — Put the outcome into the summary and close the report in the status row. In HTML
  add `data-custom` to its first `p` so the script leaves your text in place.
- **Local sizing** — `--s2g-live-report-max-width` (default `44rem`), `--s2g-live-report-time-width`
  (default `3.5rem`) and `--s2g-live-report-padding` above and below each entry (default
  `var(--s2g-space-5)`).

## React

```tsx
import { LiveReport, type LiveReportEntry } from '@slop2gether/react/live-report';

export function CraneReport({ entries }: { entries: LiveReportEntry[] }) {
  return (
    <LiveReport
      aria-label="Report"
      summary={<p>The gate is still open. The pond has lost about a metre of water.</p>}
      entries={entries}
    />
  );
}
```

Pass all `entries` newest first with a stable `id`, `dateTime`, `timeLabel` and `content`. Add a new
entry to the start of the array at any time. The component holds it back together with the
changed `summary` and `status` until the reader asks. Changes inside entries that are already shown
appear at once. An optional `href` turns the time into a link to the entry. Every entry carries its
id as `data-entry`.

Use `headingAs` for all headings (default `h2`) and `status` to replace the time of the latest entry.
Set `summaryHeading` and `labels` (`latest`, `show`, `waiting`) here or once for the project with
`LanguageProvider`. Native attributes and the ref target the section.
