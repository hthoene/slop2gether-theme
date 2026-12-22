# Transcript

Show the words of a video or recording as text beside it. The current sentence is highlighted, any
sentence can be selected to go there, and the text can be searched and copied. Works with
[VideoPlayer](video-player.md) and with any native `video` or `audio`. Without media it is plain text.

**What to write** — Include every spoken sentence, name the speakers when there are several, and add
sounds and actions that matter. If nobody speaks, describe what happens. The page should make sense to
people who only read.

## React

```tsx
import { useRef } from 'react';
import { parseWebVtt, Transcript } from '@slop2gether/react/transcript';
import { VideoPlayer } from '@slop2gether/react/video-player';

export function Lesson({ captions, chapters }: { captions: string; chapters: string }) {
  const video = useRef<HTMLVideoElement>(null);

  return (
    <>
      <VideoPlayer ref={video} label="Splicing a rope" src="splice.mp4" width={1280} height={720} />
      <Transcript
        label="Transcript"
        media={video}
        cues={parseWebVtt(captions)}
        chapters={parseWebVtt(chapters)}
      />
    </>
  );
}
```

- **Text** — `cues` needs `start` in seconds and `text`, with an optional `speaker`. `parseWebVtt` reads
  both from a caption file, so captions and transcript share one source. Parse outside the component
  or keep the result, because new arrays refresh the list. Start times must be unique and ascending.
- **Headings** — `chapters` groups the sentences. Set `headingAs` to fit the page (default `h3`).
- **Media** — `media` takes a ref to the native element. Leave it out to show only the text.
- **Language** — Set `textLang` when the text differs from the page's language.
- **Labels** — Translate through `labels`, or once for the project as described in the package guides.
  `transcriptTexts` holds the English defaults. `jump` receives
  the time, `matches` the current number and the total.

The ref and native attributes target the outer `section`.

## HTML

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/transcript.css`. Render the
sentences on the server. The script adds the search and makes the times and sentences selectable.

```html
<div data-s2g-theme="daylight">
  <audio id="talk" src="talk.mp3" aria-label="Talk" controls></audio>
  <section class="s2g-transcript" id="talk-text" aria-label="Transcript">
    <div data-cues tabindex="0" role="group" aria-label="Transcript">
      <h3>The first night</h3>
      <ol>
        <li data-start="0.4">
          <button type="button" disabled>0:00</button>
          <p><b>Ines: </b>We heard the owl before we saw it.</p>
        </li>
        <li data-start="4.2">
          <button type="button" disabled>0:04</button>
          <p><b>Tomas: </b>It sat on the gate the whole time.</p>
        </li>
      </ol>
    </div>
  </section>
</div>
<script type="module">
  import { connectTranscript } from '@slop2gether/theme/components/transcript.mjs';

  const transcript = connectTranscript(
    document.querySelector('#talk-text'),
    document.querySelector('#talk'),
  );
</script>
```

Call `transcript.refresh()` after replacing sentences and `transcript.disconnect()` before removing the
element. `parseWebVtt` is available from `@slop2gether/theme/components/web-vtt.mjs`.

## Behavior

- **Following** — The transcript scrolls its own area and never the page. It stops as soon as someone
  scrolls it by wheel, touch, scrollbar or keyboard. **Follow along** starts it again. Pass
  `follow={false}` to begin without it. The button is left out when all the text fits.
- **Jumping** — Selecting a sentence or its time moves the media there and keeps it playing or paused.
  Dragging across the text selects it instead. The times are not copied along.
- **Searching** — Matches ignore case and accents. Following rests while a search is active.

## Layout and keyboard

- Set `--s2g-transcript-height` to limit the height including the search (default `26rem`). Use `none`
  to show the whole text in the page.
- The times form one tab stop. Up, Down, Home and End move between them, Enter goes to that sentence.
- In the search field, Enter moves to the next match, Shift+Enter to the previous one and Escape
  clears it.
