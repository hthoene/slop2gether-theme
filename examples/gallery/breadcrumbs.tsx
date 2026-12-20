import { useRef, useState } from 'react';
import { Breadcrumbs, Button } from '@slop2gether/react';

const path = [
  'Library',
  'Projects',
  'North Atlantic',
  'Field recordings',
  'ReykjavikHarbourAmbience.wav',
];
const recording = path.length - 1;

export function BreadcrumbsDemo() {
  const [level, setLevel] = useState(recording);
  const action = useRef<HTMLButtonElement>(null);

  return (
    <div className="field-demo">
      <Breadcrumbs
        aria-label="Recording location"
        aria-live="polite"
        aria-atomic="true"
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
      <div className="row">
        <Button ref={action} onClick={() => setLevel(level === recording ? 0 : recording)}>
          {level === recording ? 'Back to library' : 'Open recording'}
        </Button>
      </div>
    </div>
  );
}
