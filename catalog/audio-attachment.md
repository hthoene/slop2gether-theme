# AudioAttachment

Use in a [message history](message-history.md) to review a recording in place. For full
transport controls or a selected passage, use [AudioWaveform](audio-waveform.md) directly.
Load the theme or combine the base with `audio-attachment.css`.

## HTML

```html
<div data-s2g-theme="keynote">
  <div class="s2g-audio-attachment" role="group" aria-label="Horn check" id="horn">
    <audio src="horn.wav" preload="metadata"></audio>
    <strong>Horn check</strong>
    <div>
      <button type="button" class="s2g-button s2g-icon-button" aria-label="Play horn check">
        <span aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 3v18l15-9z" /></svg>
        </span>
      </button>
      <label class="s2g-audio-waveform">
        <span data-peaks aria-hidden="true"></span>
        <input type="range" aria-label="Horn check position" step="any" value="0" disabled />
        <bdi aria-hidden="true">0 s</bdi>
        <bdi aria-hidden="true">0 s</bdi>
      </label>
    </div>
    <span role="status"></span>
  </div>
</div>
<script>
  const clip = document.getElementById('horn');
  const media = clip.querySelector('audio');
  const button = clip.querySelector('button');
  const seek = clip.querySelector('input');
  const [elapsed, total] = clip.querySelectorAll('bdi');
  function update() {
    button.setAttribute('aria-label', media.paused ? 'Play horn check' : 'Pause horn check');
    button
      .querySelector('path')
      .setAttribute('d', media.paused ? 'M6 3v18l15-9z' : 'M5 4h5v16H5zM14 4h5v16h-5z');
    if (!Number.isFinite(media.duration)) return;
    seek.disabled = false;
    seek.max = media.duration;
    seek.value = media.currentTime;
    elapsed.textContent = media.currentTime.toFixed(1) + ' s';
    total.textContent = media.duration.toFixed(1) + ' s';
    seek.setAttribute('aria-valuetext', elapsed.textContent + ' of ' + total.textContent);
  }
  function failed() {
    button.disabled = seek.disabled = true;
    clip.querySelector('[role=status]').textContent = 'Cannot play this recording.';
  }
  button.onclick = () => {
    if (!media.paused) media.pause();
    else
      media.play().catch((error) => {
        if (error.name !== 'AbortError') failed();
      });
  };
  seek.oninput = () => {
    media.currentTime = seek.valueAsNumber;
  };
  media.ontimeupdate = media.ondurationchange = media.onplay = media.onpause = update;
  media.onerror = failed;
  if (media.error) failed();
  else update();
</script>
```

See [AudioWaveform](audio-waveform.md) for peak markup and progress updates.

## React

```tsx
import { AudioAttachment } from '@slop2gether/react/audio-attachment';

export function HornCheck({ peaks }: { peaks: number[] }) {
  return <AudioAttachment src="horn.wav" label="Horn check" amplitudes={peaks} />;
}
```

- Supply a playable URL and a descriptive label. Use a blob URL for a local file and
  revoke it when done. Playback starts on request and pauses on unmount or source change.
  Use `beforePlay(audio)` to pause other recordings in the same conversation. Pause hidden
  players when navigating away. See the [local example](../examples/gallery/audio-file.tsx).
- Pass normalized peaks for equal time intervals in `amplitudes`. Use `onDuration` to decide
  whether to decode short files. A plain track supports the same gestures when peaks are
  unavailable. Seeking requires a finite duration in seconds. For recordings with no
  duration metadata, provide the measured length in `fallbackDuration`.
- Tap or drag to seek. Tab to the button and use Enter or Space, then Tab to the slider
  and use arrows, Home or End. Localize `playLabel`, `pauseLabel`, `seekLabel`, `errorLabel`
  and `formatTime`. Include the recording name in accessible labels.
- Set `--s2g-audio-attachment-width` to change the preferred width (20rem). The player
  fits its parent and inherits the text color for use in different message bubbles.
