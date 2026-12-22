# SyncStatus

Say where one record is. Five states cover its way to the server: only on this device, being sent,
sent, not sent and needing a decision. Working without a connection is normal, so only a failed
transfer and a conflict stand out. Each state has its own symbol and its own words. Use
[SyncSummary](sync-summary.md) for the whole app and [UploadList](upload-list.md) for files with
progress. Load the base and `sync-status.css` or the full theme.

## HTML

Place the status last in its line or on a line of its own. The symbol keeps its size, so a change of
words never moves the content around it.

```html
<div data-s2g-theme="keynote">
  <strong>Moth trap, pond</strong><br />
  <span class="s2g-sync-status" data-state="local">
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M6 2.5h8v15H6zM9 15h2" />
    </svg>
    <span>On this device</span>
    <span>changed 21:40</span>
  </span>
</div>
```

| `data-state` | Default words    | Path                                                        |
| ------------ | ---------------- | ----------------------------------------------------------- |
| `local`      | On this device   | `M6 2.5h8v15H6zM9 15h2`                                     |
| `sending`    | Sending          | `M10 15V3.5M5.5 8 10 3.5 14.5 8M5 17.5h10`                  |
| `synced`     | Sent             | `M3.5 10.5l4.5 4.5 8.5-10`                                  |
| `failed`     | Not sent         | `M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0zM10 5.8v5M10 13.8v.2` |
| `conflict`   | Needs a decision | `M10 17.5V12L4 6M4 10V6h4M10 12l6-6M12 6h4v4`               |

Update the attribute, path and words together. The second span is optional.

## React

```tsx
import { SyncStatus, type SyncState } from '@slop2gether/react/sync-status';

type Reading = { id: string; place: string; state: SyncState; changed: string };

export function Readings({ readings }: { readings: Reading[] }) {
  return (
    <ul>
      {readings.map(({ id, place, state, changed }) => (
        <li key={id}>
          {place}
          <br />
          <SyncStatus state={state} detail={state === 'local' ? `changed ${changed}` : undefined} />
        </li>
      ))}
    </ul>
  );
}
```

- **State** — The app owns storage and transfers and passes the result. Set `local` only after the
  device has stored the change. Set `synced` only after the server has confirmed it.
- **Failure** — Give the reason and a retry button beside the status. Say that the change is kept.
- **Announcements** — A list of statuses stays silent. Set `announce` (`role="status"` in HTML) on the
  single record that is open. [SyncSummary](sync-summary.md) announces progress for the whole app.
- **Compact** — `compact` (`data-compact="true"`) shows the symbol alone and keeps the words for
  assistive technology and as a tooltip. Use it where the same state is written out nearby.
- **Localization** — Translate the words with `labels`. Name the actual device if that is clearer,
  such as “On this phone”.
- **Appearance** — Override `--s2g-sync-status-icon-size` (default `--s2g-icon-size`) locally.
