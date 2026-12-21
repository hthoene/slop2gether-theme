import { useState } from 'react';
import { Button, RangeSlider, Switch } from '@slop2gether/react';
import type { Example } from './gallery';

const initialRange = { lower: 50, upper: 180 };

function RangeSliderDemo() {
  const [locked, setLocked] = useState(false);
  const [readOnly, setReadOnly] = useState(false);
  const [showBounds, setShowBounds] = useState(true);
  const [showMarks, setShowMarks] = useState(true);
  const [range, setRange] = useState(initialRange);
  const [clip, setClip] = useState({ lower: 20, upper: 50 });

  return (
    <div className="field-demo">
      <RangeSlider
        legend="Clip selection"
        hint={`${clip.upper - clip.lower} s selected. Choose 15–30 seconds in 5-second steps.`}
        lowerLabel="Start"
        upperLabel="End"
        max={60}
        step={5}
        aria-disabled={locked}
        readOnly={readOnly}
        showBounds={showBounds}
        marks={showMarks ? [15, 30, 45] : undefined}
        minSpan={15}
        maxSpan={30}
        value={clip}
        formatValue={(seconds) => `${seconds} s`}
        onValueChange={setClip}
      />
      <RangeSlider
        legend="Nightly price"
        lowerName="minPrice"
        upperName="maxPrice"
        min={25}
        max={250}
        step={5}
        aria-disabled={locked}
        readOnly={readOnly}
        showBounds={showBounds}
        marks={showMarks ? [125] : undefined}
        value={range}
        formatValue={(price) => `$${price}`}
        onValueChange={setRange}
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
        Mark 15 s intervals and $125
        <Switch
          checked={showMarks}
          onChange={(event) => setShowMarks(event.currentTarget.checked)}
        />
      </label>
      <div className="row">
        <Button disabled={readOnly || locked} onClick={() => setRange({ lower: 125, upper: 125 })}>
          Set both to $125
        </Button>
      </div>
    </div>
  );
}

export default {
  group: 'Choices',
  render: RangeSliderDemo,
  icon: 'M2 12h2 M10 12h4 M20 12h2 M4 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0 M14 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
} satisfies Example;
