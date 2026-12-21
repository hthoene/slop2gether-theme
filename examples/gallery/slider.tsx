import { useState } from 'react';
import { Slider, Switch } from '@slop2gether/react';

export function SliderDemo() {
  const [volume, setVolume] = useState(70);
  const [speed, setSpeed] = useState(1.25);
  const [muted, setMuted] = useState(false);

  return (
    <div className="field-demo">
      <Slider
        label="Volume"
        value={volume}
        step={5}
        disabled={muted}
        formatValue={(value) => `${value}%`}
        onChange={(event) => setVolume(event.currentTarget.valueAsNumber)}
      />
      <Slider
        label="Playback speed"
        min={0.5}
        max={2}
        step={0.25}
        value={speed}
        formatValue={(value) => `\u2066${value}×\u2069`}
        aria-valuetext={`${speed} times normal speed`}
        onChange={(event) => setSpeed(event.currentTarget.valueAsNumber)}
      />
      <label className="row">
        Mute audio
        <Switch checked={muted} onChange={(event) => setMuted(event.currentTarget.checked)} />
      </label>
    </div>
  );
}
