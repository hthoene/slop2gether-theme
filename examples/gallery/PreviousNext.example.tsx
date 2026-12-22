import { useState } from 'react';
import { PreviousNext } from '@slop2gether/react';
import type { Example } from './gallery';

const walks = [
  'Mill Lane loop',
  'Down to the old quarry',
  'Three stiles and a brook',
  'The long way to the station',
];

function PreviousNextDemo() {
  const [index, setIndex] = useState(1);
  // In an app each walk has its own address. The demo keeps the gallery's own.
  const link = (target: number) =>
    walks[target] === undefined
      ? undefined
      : {
          href: '#example-previous-next',
          title: walks[target],
          onClick(event: React.MouseEvent) {
            event.preventDefault();
            setIndex(target);
          },
        };
  return (
    <div className="field-demo">
      <p role="status">
        You are reading <strong>{walks[index]}</strong>.
      </p>
      <PreviousNext
        aria-label="Walks near the station"
        position={`${index + 1} of ${walks.length} walks`}
        previous={link(index - 1)}
        next={link(index + 1)}
      />
    </div>
  );
}

export default {
  group: 'Navigation',
  render: PreviousNextDemo,
  icon: 'M9 6l-6 6 6 6 M3 12h7 M15 6l6 6-6 6 M21 12h-7',
} satisfies Example;
