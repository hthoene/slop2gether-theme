# VideoPlayer

Play a video as part of the page. The player builds on the native `video` element and WebVTT tracks.
Pair it with a [Transcript](transcript.md) so people can read along, search and jump. For a video from
another provider use [ExternalContent](external-content.md), for a short recording in a conversation
[AudioAttachment](audio-attachment.md), and for writing captions [CaptionEditor](caption-editor.md).

**What it shows** — Play, a timeline with loaded range and chapter gaps, time, chapters, volume, captions,
speed, picture in picture and full screen. Anything the browser or file lacks stays out of the bar.
Without the script the browser's own controls remain, so the video always plays.

## HTML

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/video-player.css`. The menus,
icon buttons and hints are included.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-video-player" id="film" role="group" aria-label="Splicing a rope" tabindex="-1">
    <video
      controls
      playsinline
      preload="metadata"
      width="1280"
      height="720"
      poster="splice.webp"
      aria-label="Splicing a rope"
    >
      <source src="splice.webm" type="video/webm" />
      <source src="splice.mp4" type="video/mp4" />
      <track kind="captions" src="splice.en.vtt" srclang="en" label="English" default />
      <track kind="captions" src="splice.de.vtt" srclang="de" label="Deutsch" />
      <track kind="chapters" src="splice.chapters.vtt" srclang="en" />
    </video>
  </div>
</div>
<script type="module">
  import { connectVideoPlayer } from '@slop2gether/theme/components/video-player.mjs';

  const disconnect = connectVideoPlayer(document.querySelector('#film'));
</script>
```

Call `disconnect()` before removing the player. It brings the browser's controls back. Pass
`{ silent: true }` for a film without a sound track and `{ labels }` to translate.

## React

```tsx
import { VideoPlayer } from '@slop2gether/react/video-player';

export function SpliceFilm() {
  return (
    <VideoPlayer label="Splicing a rope" poster="splice.webp" width={1280} height={720}>
      <source src="splice.webm" type="video/webm" />
      <source src="splice.mp4" type="video/mp4" />
      <track kind="captions" src="splice.en.vtt" srcLang="en" label="English" default />
      <track kind="captions" src="splice.de.vtt" srcLang="de" label="Deutsch" />
      <track kind="chapters" src="splice.chapters.vtt" srcLang="en" />
    </VideoPlayer>
  );
}
```

The ref and native attributes target the `video`. `className` and `style` target the outer element.
Seek with `ref.current.currentTime` and start with `ref.current.play()`. The controls follow.

- **Size** — `width` and `height` are required. They reserve the picture's area before anything loads,
  and the room for the controls is held as well, so the page does not move.
- **Captions** — Each `captions` or `subtitles` track needs `srcLang` and `label`. Mark one as `default`
  to start with it. One track switches on and off directly, several open a menu. The player draws them
  above the controls and ignores positions set in the file.
- **Chapters** — One track with `kind="chapters"` fills the menu and the gaps in the timeline.
- **No sound** — Set `silent` when the file has no sound track. The bar then says so in place of the
  volume. If a film has sound but no voice, mention that next to it and let captions do the explaining.
- **Autoplay** — Left out on purpose. A film with sound starts when someone asks for it.
- **Text** — Translate through `labels`, or once for the project as described in the package guides.
  `videoPlayerTexts` holds the English defaults. `progress`,
  `currentChapter`, `currentCaptions` and `currentSpeed` are functions that receive the values.

Track files must come from the same origin, or set `crossOrigin` and allow it on the server. Browsers
block them for pages opened from disk.

## States

- **Before playing** — The poster shows a play symbol with the length. The whole picture is clickable.
- **Loading** — A spinner appears once playback has waited for 300 ms, and a status is announced.
- **Error** — A message and **Try again** replace the picture without changing its size. A second
  attempt continues at the same position. The button stays focused and busy until the video loads or
  the message is announced again. Keep the content readable without the film.
- **End** — The symbol changes to play again.
- **Full screen** — The controls hide after 2.5 seconds of playback. They stay while paused, while a
  menu is open, under the mouse and while a control has keyboard focus. On an iPhone the system's own
  player takes over with the selected captions.

## Keyboard and touch

Tab reaches every control. The shortcuts work only while focus is inside the player.

| Key                | Action                               |
| ------------------ | ------------------------------------ |
| Space, K           | Play or pause                        |
| Left, Right        | Back or forward 5 seconds            |
| J, L               | Back or forward 10 seconds           |
| Home, End          | Start or end                         |
| Up, Down           | Volume, or 5 seconds on the timeline |
| Page Up, Page Down | 30 seconds on the timeline           |
| M                  | Mute                                 |
| C                  | Captions on or off                   |
| F                  | Full screen                          |
| <, >               | Slower or faster                     |

On touch screens all controls are at least 44 px. In full screen the first tap brings the controls
back and the next one pauses. Below 36rem of player width the chapter moves to its own row, and the
volume slider gives way to the mute button and the device's own buttons.

## Adjust

Set `--s2g-video-player-caption-size` to change the captions (by default they grow with the player from
0.9375rem to 1.75rem). The timeline and selected options follow `--s2g-accent`.
