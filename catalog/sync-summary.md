# SyncSummary

Keep one quiet strip below the app bar that says whether the app is connected and what still waits
on this device. Being offline is a normal state and looks like one. Use
[SyncStatus](sync-status.md) for each record and [ConflictReview](conflict-review.md) where two
people changed the same one. Load the base and `sync-summary.css` or the full theme.

## HTML

The first line is a live region. Keep counts that change during a transfer in the second line, so
screen readers hear the start and the result and none of the steps between.

```html
<div data-s2g-theme="keynote">
  <div class="s2g-sync-summary" role="group" aria-label="Sync status" data-state="offline">
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path
        d="M3 3l14 14M10 16v.1M7 13a4.3 4.3 0 0 1 5-.8M4 9.8a8.6 8.6 0 0 1 3.4-2M10.5 7a8.6 8.6 0 0 1 5.5 2.8"
      />
    </svg>
    <div>
      <div role="status">Offline</div>
      <div>3 on this device</div>
    </div>
    <button class="s2g-button" type="button">Changes</button>
  </div>
</div>
```

Use `data-state` `offline`, `sending`, `attention`, `waiting` or `synced`. The other symbols are in
the table of [SyncStatus](sync-status.md): `conflict` for attention and `local` for waiting.

## React

```tsx
import { Button } from '@slop2gether/react/button';
import { SyncSummary } from '@slop2gether/react/sync-summary';

type Outbox = { online: boolean; waiting: number; failed: number; done: number; busy: boolean };

export function FieldStatus({ outbox, open }: { outbox: Outbox; open: () => void }) {
  const { online, waiting, failed, done, busy } = outbox;
  return (
    <SyncSummary
      online={online}
      local={waiting}
      failed={failed}
      sending={busy ? { done, total: done + waiting } : undefined}
      detail="Checked at 14:02"
      action={<Button onClick={open}>Changes</Button>}
    />
  );
}
```

- **State** — Pass counts. The strip derives the words in this order: offline, sending, conflicts and
  failures, waiting, everything sent. A count of zero is left out. `detail` fills the second line when
  there is nothing to count.
- **Connection** — Report the result of real requests. `navigator.onLine` alone also says yes on a
  network without internet access.
- **Action** — Lead to the list of pending changes, where each one can be retried or decided. Changes
  should go out by themselves once there is a connection. Do not ask people to start that.
- **Space** — Both lines keep their height in every state, so the content below stays in place. Keep
  the strip visible with `position: sticky` inside the scrolling view.
- **Localization** — Translate `aria-label` and `labels`. `local`, `failed`, `conflicts` and `position`
  are functions of the counts.
- **Appearance** — Override `--s2g-sync-summary-background` (default `--s2g-surface`) locally.
