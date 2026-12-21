import { useRef, useState } from 'react';
import { Breadcrumbs, Button, Switch } from '@slop2gether/react';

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
  const [compact, setCompact] = useState(true);
  const action = useRef<HTMLButtonElement>(null);

  return (
    <div className="field-demo">
      <label className="row">
        Compact path
        <Switch checked={compact} onChange={(event) => setCompact(event.currentTarget.checked)} />
      </label>
      <Breadcrumbs
        aria-label="Recording location"
        aria-live="polite"
        aria-atomic="true"
        maxVisibleParents={compact ? 2 : undefined}
        current={path[level]}
        parents={path.slice(0, level).map((label, index) => ({
          label,
          href: `#recording-level-${index}`,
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
