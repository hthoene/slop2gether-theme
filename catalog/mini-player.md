# MiniPlayer

Keep audio within reach while people browse other sections of an app. Put the player directly
above [BottomNavigation](bottom-navigation.md) in a shared app shell. Keep one media element
mounted outside the changing routes and show the bar only when a track is selected.

Load the theme or combine the base with `mini-player.css`. A grid with
`grid-template-rows: minmax(0, 1fr) auto auto` reserves space for both bars. Scroll the first
row only. The navigation handles the bottom safe area.

## HTML

```html
<div data-s2g-theme="keynote">
  <div class="s2g-mini-player">
    <button type="button" data-open aria-label="Last Car, Ida Bell, Open full player">
      <span data-artwork aria-hidden="true"><img src="/covers/last-car.jpg" alt="" /></span>
      <span data-details>
        <strong>Last Car</strong>
        <span>Ida Bell</span>
      </span>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
      >
        <path d="m5 15 7-7 7 7" />
      </svg>
    </button>
    <button type="button" data-playback aria-label="Pause Last Car">
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
        <path d="M5 4h5v16H5zM14 4h5v16h-5z" />
      </svg>
    </button>
    <span data-progress aria-hidden="true"><span style="inline-size: 25%"></span></span>
  </div>
</div>
```

Connect the first button to the full player and the second to the current media element.
On pause or end, change the playback label to “Play Last Car” and the path to
`M6 3v18l15-9z`. Restore the pause label and path when playback starts. Keep both buttons
mounted so the active one retains focus.

## React

```tsx
import { MiniPlayer } from '@slop2gether/react/mini-player';

type SoundtrackProps = {
  playing: boolean;
  elapsed: number;
  openPlayer: () => void;
  play: () => void;
  pause: () => void;
};

export function Soundtrack({ playing, elapsed, openPlayer, play, pause }: SoundtrackProps) {
  return (
    <MiniPlayer
      track="Last Car"
      subtitle="Ida Bell"
      artwork={<img src="/covers/last-car.jpg" alt="" />}
      playing={playing}
      progress={elapsed / 36}
      onOpen={openPlayer}
      onPlay={play}
      onPause={pause}
    />
  );
}
```

- **Playback** — Pass the actual state from media events. Start sound only after a user action.
  Keep the play action available on failure and explain how to retry. The optional `progress`
  is a fraction clamped to 0–1. Omit it for live streams. Provide the exact position and a
  labelled seek control in the full view, as in the [score example](../examples/gallery/MiniPlayer.example.tsx).
- **Interaction** — Tab moves between the details and playback buttons. Tap, click, Enter or
  Space activates either one. Opening the full player preserves playback. For a [Dialog](dialog.md),
  support Escape, backdrop and a visible close action. Restore focus to the details on return.
- **Labels** — Localize `openLabel`, `playLabel` and `pauseLabel`. `control` in the provided
  texts joins the action and the track. Long titles and subtitles
  truncate visually. Their full text remains in the details button name and should be visible
  in the full view. Use non-interactive decorative artwork only.
- **Appearance** — Override `--s2g-mini-player-background` (default `--s2g-surface-raised`) and
  `--s2g-mini-player-artwork-size` (default `--s2g-space-10`) locally. The ref and other native
  attributes target the outer div.
