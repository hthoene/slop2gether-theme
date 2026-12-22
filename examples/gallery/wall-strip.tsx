import { memo } from 'react';
import { walls, type Gap, type WallId } from './wall-book';
import { sequence } from './wall-pictures';

const view = { width: 360, height: 46, ground: 38 };

type Hole = { id: string; from: number; to: number; gap: Gap };

function Stones({ wall, holes }: { wall: WallId; holes: Hole[] }) {
  const random = sequence(walls.findIndex(({ id }) => id === wall) + 3);
  const stones = [];
  const inside = (x: number) => holes.some(({ from, to }) => x > from && x < to);
  for (let row = 0; row < 3; row++) {
    const y = view.ground - (row + 1) * 7;
    for (let x = row % 2 ? -4 : 0; x < view.width;) {
      const width = 9 + random() * 9;
      const start = Math.max(0, x);
      const end = Math.min(view.width, x + width);
      if (!inside((start + end) / 2)) {
        stones.push(
          <rect
            key={`${row}-${x}`}
            x={start + 0.5}
            y={y + 0.5}
            width={end - start - 1}
            height={6}
            rx={1.5}
          />,
        );
      }
      x += width;
    }
  }
  for (let x = 1; x < view.width - 3; x += 5.6) {
    const lean = random() * 1.6;
    if (inside(x + 2)) continue;
    stones.push(
      <rect
        key={`cope-${x}`}
        x={x}
        y={view.ground - 29 + lean}
        width={4.6}
        height={7.4 - lean}
        rx={1.4}
      />,
    );
  }
  return <g className="wall-stones">{stones}</g>;
}

function Fallen({ hole }: { hole: Hole }) {
  const { from, to, gap } = hole;
  const middle = (from + to) / 2;
  if (gap.state === 'Propped') {
    const rails = [15, 21, 27].map((y) => `M${from - 1} ${y + 5}H${to + 1}`).join('');
    return <path className="wall-hurdle" d={`${rails}M${middle} 14V${view.ground}`} />;
  }
  return (
    <g className="wall-stones">
      {[-7, -1, 5].map((shift, index) => (
        <rect
          key={shift}
          x={middle + shift - 2}
          y={view.ground - 4 + (index % 2) * 2}
          width={5}
          height={4}
          rx={1.4}
        />
      ))}
    </g>
  );
}

/** The wall from end to end. Gaps are drawn wider than to scale so they stay visible. */
export const WallStrip = memo(function WallStrip({
  wall,
  gaps,
  current,
}: {
  wall: WallId;
  gaps: readonly { id: string; gap: Gap }[];
  current?: string;
}) {
  const { name, length } = walls.find(({ id }) => id === wall)!;
  const holes = gaps
    .filter(({ gap }) => gap.state !== 'Rebuilt')
    .map(({ id, gap }) => {
      const x = 8 + (Math.min(gap.metres, length) / length) * (view.width - 16);
      const half = 4 + gap.width * 1.6;
      return { id, gap, from: x - half, to: x + half };
    });
  const marked = gaps.find(({ id }) => id === current);
  const mark = marked && 8 + (Math.min(marked.gap.metres, length) / length) * (view.width - 16);
  const places = holes.map(({ gap }) => `${gap.metres} m`).join(', ');

  return (
    <svg
      className="wall-strip"
      viewBox={`0 0 ${view.width} ${view.height}`}
      role="img"
      aria-label={`${name}, ${length} m. ${places ? `Gaps at ${places}` : 'No gaps'}.`}
    >
      <Stones wall={wall} holes={holes} />
      {holes.map((hole) => (
        <Fallen key={hole.id} hole={hole} />
      ))}
      <path className="wall-ground" d={`M0 ${view.ground + 0.5}H${view.width}`} />
      {mark !== undefined && (
        <path className="wall-mark" d={`M${mark} ${view.ground + 2}l4.5 5.5h-9z`} />
      )}
    </svg>
  );
});
