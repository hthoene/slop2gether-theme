import { useRef, useState } from 'react';
import { Breadcrumbs } from '@slop2gether/react/breadcrumbs';
import { Button } from '@slop2gether/react/button';
import { Slider } from '@slop2gether/react/slider';
import { Switch } from '@slop2gether/react/switch';

const path = [
  'Library',
  'Projects',
  'Field recordings',
  'North Atlantic',
  'Iceland',
  'Reykjavík harbour.wav',
];
const recording = path.length - 1;

export function BreadcrumbsDemo() {
  const [level, setLevel] = useState(recording);
  const [compact, setCompact] = useState(false);
  const [locked, setLocked] = useState(false);
  const [width, setWidth] = useState(510);
  const action = useRef<HTMLButtonElement>(null);

  return (
    <div className="field-demo">
      <Slider
        label="Maximum path width"
        min={240}
        max={800}
        step={10}
        value={width}
        formatValue={(value) => `${value} px`}
        onChange={(event) => setWidth(event.currentTarget.valueAsNumber)}
      />
      <label className="row">
        Limit to two parents
        <Switch checked={compact} onChange={(event) => setCompact(event.currentTarget.checked)} />
      </label>
      <label className="row">
        Disable Field recordings and Iceland
        <Switch checked={locked} onChange={(event) => setLocked(event.currentTarget.checked)} />
      </label>
      <Breadcrumbs
        aria-label="Recording location"
        aria-live="polite"
        aria-atomic="true"
        fitToWidth
        style={{ maxInlineSize: width }}
        maxVisibleParents={compact ? 2 : undefined}
        moreLabel={(count) => (count === 1 ? 'Show 1 more folder' : `Show ${count} more folders`)}
        current={path[level]}
        parents={path.slice(0, level).map((label, index) => ({
          label,
          href: `#recording-level-${index}`,
          'aria-disabled': locked && (index === 2 || index === 4),
          onClick(event) {
            event.preventDefault();
            setLevel(index);
            action.current?.focus();
          },
        }))}
      />
      <div className="row" style={{ justifyContent: 'end' }}>
        <Button ref={action} onClick={() => setLevel(level === recording ? 0 : recording)}>
          {level === recording ? 'Back to library' : 'Open recording'}
        </Button>
      </div>
    </div>
  );
}
