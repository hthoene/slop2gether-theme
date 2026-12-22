# PlaybackQueue

Keep the current track and its controls outside the list of upcoming tracks. Give each
queue entry its own stable ID, even when a recording appears twice. Load the base and
`playback-queue.css`, which imports [MiniPlayer](mini-player.md) and
[ReorderableList](reorderable-list.md).

## HTML

```html
<div data-s2g-theme="keynote">
  <section class="s2g-playback-queue" aria-label="Night Tram score">
    <strong>Now playing</strong>
    <div class="s2g-mini-player">
      <button type="button" data-open aria-label="Doors closing, Open full player">
        <span data-details><strong>Doors closing</strong><span>Ida Bell</span></span>
      </button>
      <button type="button" data-playback aria-label="Pause Doors closing">Ⅱ</button>
    </div>
    <strong>Up next</strong>
    <ol class="s2g-reorderable-list" role="list" aria-label="Up next">
      <li>
        <span>1</span>
        <span>
          <button type="button" data-track aria-label="Play River crossing">
            <span>River crossing<small>Cue 2 · 0:09</small></span>
          </button>
          <button type="button" data-remove aria-label="Remove River crossing from queue">×</button>
        </span>
        <div>
          <button type="button" aria-label="Move River crossing up" aria-disabled="true">↑</button>
          <button type="button" aria-label="Move River crossing down">↓</button>
        </div>
      </li>
      <li>
        <span>2</span>
        <span>
          <button type="button" data-track aria-label="Play Terminus">
            <span>Terminus<small>Cue 4 · 0:09</small></span>
          </button>
          <button type="button" data-remove aria-label="Remove Terminus from queue">×</button>
        </span>
        <div>
          <button type="button" aria-label="Move Terminus up">↑</button>
          <button type="button" aria-label="Move Terminus down" aria-disabled="true">↓</button>
        </div>
      </li>
    </ol>
    <span class="s2g-reorderable-list-status" role="status" aria-atomic="true"></span>
  </section>
</div>
```

Connect the buttons to the app's player and queue. Follow the linked list pattern for
move buttons, optional grip, boundaries and position announcements. Update only upcoming
rows on remove or reorder. Keep focus on the same move control, a neighboring remove button
after removal, or the playback button when playing a new track or clearing the last entry.

## React

```tsx
import { useState } from 'react';
import { PlaybackQueue, type PlaybackQueueItem } from '@slop2gether/react/playback-queue';
import type { MiniPlayerProps } from '@slop2gether/react/mini-player';

type Props = {
  current: MiniPlayerProps;
  start: (id: string) => void;
};

export function CueQueue({ current, start }: Props) {
  const [tracks, setTracks] = useState<PlaybackQueueItem[]>([
    { id: 'bridge', label: 'River crossing', subtitle: 'Cue 2 · 0:09' },
    { id: 'stop', label: 'Terminus', subtitle: 'Cue 4 · 0:09' },
  ]);

  function remove(id: string) {
    setTracks((items) => items.filter((item) => item.id !== id));
  }

  return (
    <PlaybackQueue
      aria-label="Night Tram score"
      current={current}
      upcoming={tracks}
      onReorder={setTracks}
      onRemove={remove}
      onPlayTrack={(id) => {
        start(id);
        remove(id);
      }}
    />
  );
}
```

- Pass playback state, progress and handlers through `current`. Keep the audio element mounted.
  Read the latest first entry on track end. The [gallery example](../examples/gallery/PlaybackQueue.example.tsx)
  plays a selected cue immediately and keeps all other upcoming cues in order.
- Tap a track to play it, the cross to remove it or an arrow to move it. Drag the grip
  past another row's midpoint to reorder. Escape cancels a drag. Tab between actions and
  activate with Enter or Space. Alt+ArrowUp and Alt+ArrowDown work on either move button.
- Supply `labels` for `current`, `upcoming`, `empty` and the `play(name)` and `remove(name)`
  functions. Localize `moveLabel` and `moveMessage` as for ReorderableList. The player remains
  available with an empty queue. Native attributes and the ref target the section.
- Set `--s2g-playback-queue-row-padding` to adjust vertical spacing around each row.
  Move controls wrap below the track on narrow screens.
