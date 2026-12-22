import { useState } from 'react';
import { Slider } from '@slop2gether/react/slider';
import { Switch } from '@slop2gether/react/switch';

export function SliderDemo() {
  const [volume, setVolume] = useState(70);
  const [speed, setSpeed] = useState(1.25);
  const [muted, setMuted] = useState(false);
  const [markSpeed, setMarkSpeed] = useState(true);
  const [locked, setLocked] = useState(false);
  const [readOnly, setReadOnly] = useState(false);
  const [showBounds, setShowBounds] = useState(true);

  return (
    <div className="field-demo">
      <Slider
        label="Volume"
        name="volume"
        value={volume}
        step={5}
        marks={[25, 50, 75]}
        disabled={muted}
        aria-disabled={locked}
        readOnly={readOnly}
        showBounds={showBounds}
        formatValue={(value) => `${value}%`}
        onChange={(event) => setVolume(event.currentTarget.valueAsNumber)}
      />
      <Slider
        label="Playback speed"
        name="speed"
        min={0.5}
        max={2}
        step={0.25}
        value={speed}
        marks={markSpeed ? [1] : undefined}
        aria-disabled={locked}
        readOnly={readOnly}
        showBounds={showBounds}
        formatValue={(value) => `\u2066${value}×\u2069`}
        aria-valuetext={`${speed} times normal speed`}
        onChange={(event) => setSpeed(event.currentTarget.valueAsNumber)}
      />
      <label className="row">
        Disable but keep focusable
        <Switch checked={locked} onChange={(event) => setLocked(event.currentTarget.checked)} />
      </label>
      <label className="row">
        Read only
        <Switch checked={readOnly} onChange={(event) => setReadOnly(event.currentTarget.checked)} />
      </label>
      <label className="row">
        Show limits
        <Switch
          checked={showBounds}
          onChange={(event) => setShowBounds(event.currentTarget.checked)}
        />
      </label>
      <label className="row">
        Mark normal speed (1×)
        <Switch
          checked={markSpeed}
          onChange={(event) => setMarkSpeed(event.currentTarget.checked)}
        />
      </label>
      <label className="row">
        Mute audio
        <Switch checked={muted} onChange={(event) => setMuted(event.currentTarget.checked)} />
      </label>
    </div>
  );
}
