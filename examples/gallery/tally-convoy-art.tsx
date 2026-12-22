import { box, circle, line } from './tally-drawing';

const road = 292;

function wheels(from: number, count: number, step: number, radius: number) {
  let tyres = '';
  let hubs = '';
  for (let index = 0; index < count; index += 1) {
    tyres += circle(from + index * step, road - radius, radius);
    hubs += circle(from + index * step, road - radius, radius * 0.42);
  }
  return (
    <>
      <path className="tally-dark" d={tyres} />
      <path className="tally-wall-a" d={hubs} />
    </>
  );
}

function Tractor({ x, flip }: { x: number; flip?: boolean }) {
  return (
    <g transform={flip ? `translate(${2 * x + 140} 0) scale(-1 1)` : undefined}>
      <path className="tally-dark" d={box(x + 4, road - 24, 132, 12)} />
      <path className="tally-cab" d={`M${x} ${road - 16}v-46l9 -22h40v68z`} />
      <path className="tally-glass" d={`M${x + 5} ${road - 52}l7 -24h20v24z`} />
      <path
        className="tally-wall-b"
        d={box(x + 54, road - 66, 26, 42) + box(x + 84, road - 42, 48, 18)}
      />
      <path className="tally-beacon" d={box(x + 22, road - 91, 12, 7)} />
      {wheels(x + 20, 1, 1, 11)}
      {wheels(x + 74, 3, 23, 11)}
    </g>
  );
}

function Transformer() {
  let fins = '';
  for (let index = 0; index < 21; index += 1)
    fins += line(507 + index * 9, 152, 507 + index * 9, 226);
  return (
    <g>
      <path className="tally-girder" d="M372 214l110 -8v44l-110 8zM828 214l-110 -8v44l110 8z" />
      <path className="tally-body" d={box(482, 138, 236, 118)} />
      <path className="tally-body-dark" d={box(498, 148, 200, 82)} />
      <path className="tally-fins" d={fins} />
      <path className="tally-body" d={box(474, 128, 252, 13) + box(474, 246, 252, 13)} />
      <path
        className="tally-dark"
        d={box(520, 110, 22, 18) + box(589, 110, 22, 18) + box(658, 110, 22, 18)}
      />
      <path
        className="tally-body"
        d={box(514, 106, 34, 6) + box(583, 106, 34, 6) + box(652, 106, 34, 6)}
      />
      <path className="tally-beacon" d={box(482, 236, 236, 6)} />
    </g>
  );
}

function Person({ x, arm = 0 }: { x: number; arm?: number }) {
  return (
    <g>
      <path className="tally-dark" d={`M${x - 5} ${road - 17}h10l1 20h-4l-2 -14l-2 14h-4z`} />
      <path className="tally-vest" d={`M${x - 6} ${road - 33}h12v17h-12z`} />
      <circle className="tally-skin" cx={x} cy={road - 38} r="4.6" />
      {arm !== 0 && <path className="tally-limb-thin" d={line(x, road - 30, x + arm, road - 42)} />}
    </g>
  );
}

function skyline() {
  const fronts = [70, 58, 84, 64, 76, 52, 88, 66, 72, 60, 80, 56, 74, 68, 62, 82];
  let walls = '';
  let roofs = '';
  let glass = '';
  let x = -10;
  for (const [index, width] of fronts.entries()) {
    const eaves = 150 + ((index * 37) % 34);
    walls += box(x, eaves, width, road - eaves);
    roofs += `M${x - 2} ${eaves}l10 -${26 + ((index * 11) % 14)}h${width - 16}l10 ${26 + ((index * 11) % 14)}z`;
    for (let left = x + 11; left < x + width - 14; left += 23) {
      glass += box(left, eaves + 18, 12, 20) + box(left, eaves + 62, 12, 22);
    }
    x += width + (index === 7 ? 34 : 0);
  }
  return { walls, roofs, glass };
}

type Props = { label?: string; close?: boolean };

/** The load on its way along Station Approach. Use `close` for a small space. */
export function ConvoyDrawing({ label, close }: Props) {
  const { walls, roofs, glass } = skyline();
  return (
    <svg
      className="tally-art"
      viewBox={close ? '330 40 540 304' : '0 20 1200 330'}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <path className="tally-sky" d="M0 0h1200v350h-1200z" />
      <path className="tally-wall-a" d={walls} />
      <path className="tally-wall-b" d={roofs} />
      <path className="tally-glass" d={glass} />
      <path className="tally-road" d={box(0, road - 2, 1200, 70)} />
      <path className="tally-thin" d={line(0, road - 2, 1200, road - 2)} />
      <Tractor x={56} />
      <path className="tally-dark" d={box(192, road - 34, 200, 7) + box(808, road - 34, 200, 7)} />
      <path
        className="tally-girder"
        d={box(212, road - 40, 176, 20) + box(812, road - 40, 176, 20)}
      />
      {wheels(222, 11, 15.6, 7.4)}
      {wheels(822, 11, 15.6, 7.4)}
      <Transformer />
      <Tractor x={1004} flip />
      <Person x={438} arm={13} />
      <Person x={760} />
      <Person x={30} arm={-12} />
      <Person x={1170} />
    </svg>
  );
}

const bend = { x: 640, y: 372, radius: 226 };
const half = 190;

/** The trailer's middle follows the bend while both ends steer along it. */
function trailerAt(distance: number) {
  const quarter = (bend.radius * Math.PI) / 2;
  const onCurve = Math.min(Math.max(distance, 0), quarter);
  const angle = onCurve / bend.radius;
  const before = Math.min(distance, 0);
  const after = Math.max(distance - quarter, 0);
  return {
    x: bend.x - Math.cos(angle) * bend.radius + after,
    y: bend.y - Math.sin(angle) * bend.radius - before,
    turn: (angle * 180) / Math.PI - 90,
  };
}

/** Seen from above: three positions of the trailer between the buildings. */
export function BendPlan({ label }: { label: string }) {
  return (
    <svg className="tally-art tally-plan" viewBox="0 0 900 560" role="img" aria-label={label}>
      <path className="tally-road" d="M0 0h900v560h-900z" />
      <path className="tally-wall-b" d="M0 0h306v560h-306z M306 0h594v50h-594z" />
      <path className="tally-wall-b" d="M520 560v-236q0 -84 84 -84h296v320z" />
      <path className="tally-awning" d="M306 226h28v92h-28z" />
      {[-150, 178, 500].map((distance, index) => {
        const { x, y, turn } = trailerAt(distance);
        return (
          <g
            key={distance}
            className={index === 1 ? 'tally-now' : 'tally-then'}
            transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)})`}
          >
            <rect x={-half} y="-32" width={half * 2} height="64" rx="3" />
            <rect className="tally-load" x="-66" y="-29" width="132" height="58" />
          </g>
        );
      })}
      <text x="24" y="276">
        Chemist’s awning
      </text>
      <text x="590" y="420">
        Saddler’s
      </text>
      <text transform="translate(350 540) rotate(-90)">Corn Street</text>
      <text x="876" y="86" textAnchor="end">
        Exchange Square
      </text>
    </svg>
  );
}
