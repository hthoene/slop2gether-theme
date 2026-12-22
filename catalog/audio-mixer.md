# AudioMixer

Balance several tracks while listening to a mix. Each row keeps the volume setting separate
from the measured output peak. Use [AudioWaveform](audio-waveform.md) for seeking in one
recording.

## HTML

Load `base.css` and `components/audio-mixer.css`. Repeat the inner group for each track.
Keep each control's name unique. Synchronize the [Slider](slider.md) fill, percentage and
accessible value on input. Toggle `aria-pressed` for Mute and Solo independently.

```html
<div data-s2g-theme="keynote">
  <div class="s2g-audio-mixer" role="group" aria-label="Audio mixer">
    <div role="group" aria-label="Bass">
      <strong><bdi>Bass</bdi></strong>
      <button class="s2g-button" type="button" aria-label="Mute Bass" aria-pressed="false">
        Mute
      </button>
      <button class="s2g-button" type="button" aria-label="Solo Bass" aria-pressed="false">
        Solo
      </button>
      <label class="s2g-slider">
        <span>Volume</span>
        <span aria-hidden="true">58%</span>
        <span data-marks aria-hidden="true"><span style="inline-size: 58%"></span></span>
        <input type="range" value="58" aria-label="Volume Bass" aria-valuetext="58%" />
      </label>
      <label class="s2g-meter">
        <span>Peak</span>
        <strong aria-hidden="true"><bdi>−18 dBFS</bdi></strong>
        <meter
          min="-60"
          max="0"
          value="-18"
          aria-label="Peak Bass"
          aria-valuetext="−18 dBFS"
        ></meter>
      </label>
    </div>
  </div>
</div>
```

## React

```tsx
import { useState } from 'react';
import { AudioMixer, audioMixerGains, type AudioMixerTrack } from '@slop2gether/react/audio-mixer';

type Session = {
  peaks: Record<string, number>;
  applyGains: (gains: Record<string, number>) => void;
};

export function RhythmSection({ peaks, applyGains }: Session) {
  const [tracks, setTracks] = useState<AudioMixerTrack[]>([
    { id: 'kick', label: 'Kick', volume: 74 },
    { id: 'bass', label: 'Bass', volume: 58 },
  ]);
  return (
    <AudioMixer
      tracks={tracks}
      peaks={peaks}
      onChange={(changed) => {
        const next = tracks.map((track) => (track.id === changed.id ? changed : track));
        setTracks(next);
        applyGains(audioMixerGains(next));
      }}
    />
  );
}
```

Use stable unique IDs and integer volume percentages from 0 to 100. The host owns playback.
Start only on user action, apply the initial gains and keep Stop available. See the
[local loop example](../examples/gallery/AudioMixer.example.tsx) for Web Audio wiring.

`audioMixerGains(tracks)` maps IDs to linear gain from 0 to 1. If any `solo` is set, only
solo tracks pass. A `muted` track stays silent even when soloed. Neither switch changes
the stored volume. Pass output peaks **after** gain by track ID in dBFS. Use `{}` when
stopped. Missing readings and negative infinity represent silence. The [Meter](meter.md)
bars share a −60 to 0 dBFS scale. Keep peak updates outside live regions.

Tab through controls, press Space or Enter to toggle and use arrow keys, Home and End on
the slider. Translate `labels` (`volume`, `mute`, `solo`, `peak`) and name the outer group
with `aria-label`. Native attributes and the ref target that group. Set
`--s2g-audio-mixer-level` to customize the peak fill for all tracks.

Use `renderTrackControls(track)` to place extra controls such as [AudioFade](audio-fade.md)
below each meter. In HTML, wrap them in a final `<div data-controls>` inside the track group.
