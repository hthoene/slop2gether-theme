import { box, circle, line } from './tally-drawing';

function gear(x: number, y: number, radius: number, teeth: number) {
  let d = '';
  for (let index = 0; index < teeth * 2; index += 1) {
    const outer = index % 2 ? radius : radius * 1.1;
    for (const edge of [0.12, 0.88]) {
      const angle = ((index + edge) / (teeth * 2)) * Math.PI * 2;
      const point = `${(x + Math.cos(angle) * outer).toFixed(1)} ${(y + Math.sin(angle) * outer).toFixed(1)}`;
      d += (d ? 'L' : 'M') + point;
    }
  }
  return `${d}z`;
}

function marks() {
  let d = '';
  for (let minute = 0; minute < 60; minute += 1) {
    const angle = (minute / 60) * Math.PI * 2;
    const inner = minute % 5 ? 122 : 104;
    d += line(
      300 + Math.sin(angle) * inner,
      210 - Math.cos(angle) * inner,
      300 + Math.sin(angle) * 128,
      210 - Math.cos(angle) * 128,
    );
  }
  return d;
}

/** The dial leans against the bench. The movement stands beside it with its new wheel. */
export function ExchangeClock({ label }: { label?: string }) {
  return (
    <svg
      className="tally-art"
      viewBox="0 0 800 450"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <path className="tally-wall-a" d={box(0, 0, 800, 450)} />
      <path className="tally-wall-c" d={box(0, 366, 800, 84)} />
      <path className="tally-dark" d={box(0, 362, 800, 14)} />
      <path className="tally-dark" d={circle(300, 210, 156)} />
      <path className="tally-paper" d={circle(300, 210, 140)} />
      <path className="tally-thin" d={circle(300, 210, 128)} />
      <path className="tally-mark" d={marks()} />
      <path className="tally-hand" d={`${line(300, 210, 363, 246)}M300 210L387 160`} />
      <path className="tally-dark" d={circle(300, 210, 9)} />
      <path className="tally-wall-b" d={box(516, 128, 18, 234) + box(704, 128, 18, 234)} />
      <path className="tally-wall-b" d={box(506, 118, 226, 16)} />
      <path className="tally-wall-c" d={gear(596, 214, 62, 24)} />
      <path className="tally-paper" d={circle(596, 214, 44)} />
      <path className="tally-dark" d={box(592, 168, 8, 92) + box(550, 210, 92, 8)} />
      <path className="tally-new" d={gear(660, 292, 40, 16)} />
      <path className="tally-paper" d={circle(660, 292, 9)} />
      <path className="tally-wall-c" d={gear(576, 312, 32, 12)} />
      <path className="tally-dark" d={circle(576, 312, 7)} />
    </svg>
  );
}
