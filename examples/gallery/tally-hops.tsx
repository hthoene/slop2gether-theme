import { box, leaf, line, randomFrom } from './tally-drawing';

const horizon = 250;
const vanishing = 690;
const rows = [-9, -7, -5, -3, -1.6, 1.6, 3, 5, 7, 9, 11];
const depths = [1, 1.35, 1.8, 2.4, 3.2, 4.3, 5.8, 8];

/** Puts a place in the garden on paper. x is across, y up and z away from the reader, in metres. */
function project(x: number, y: number, z: number) {
  const scale = 150 / z;
  return { x: vanishing + x * scale, y: horizon + (1.7 - y) * scale, scale };
}

function between(from: ReturnType<typeof project>, to: ReturnType<typeof project>) {
  return line(from.x, from.y, to.x, to.y);
}

function Bay({ row, depth, index }: { row: number; depth: number; index: number }) {
  const random = randomFrom(Math.round((row + 20) * 97 + index * 1301));
  const foot = project(row, 0, depth);
  const top = project(row, 5.2, depth);
  let strings = '';
  let stems = '';
  let leaves = '';
  let shade = '';
  for (const side of [-0.62, 0.62]) {
    const z = depth * 1.12;
    const root = project(row, 0, z);
    const hook = project(row + side, 5.2, z);
    strings += between(root, hook);
    const grown = random(0.62, 0.86);
    const steps = Math.round(34 / Math.sqrt(depth));
    stems += line(
      root.x,
      root.y,
      root.x + (hook.x - root.x) * grown,
      root.y + (hook.y - root.y) * grown,
    );
    for (let step = 0; step < steps; step += 1) {
      const along = (step / steps) * grown;
      const size = root.scale * random(0.17, 0.3) * (1.15 - along * 0.8);
      const shape = leaf(
        root.x + (hook.x - root.x) * along,
        root.y + (hook.y - root.y) * along,
        random(-0.5, 0.8) + (step % 2 ? Math.PI : 0),
        size,
        0.8,
      );
      if (step % 3) leaves += shape;
      else shade += shape;
    }
  }
  return (
    <g opacity={Math.max(0.35, 1.08 - depth * 0.09)}>
      <path className="tally-wood" d={between(foot, top)} strokeWidth={Math.max(1, 13 / depth)} />
      <path className="tally-string" d={strings} />
      <path className="tally-vine" d={stems} strokeWidth={Math.max(0.8, 4 / depth)} />
      <path className="tally-leaf-dark" d={shade} />
      <path className="tally-leaf" d={leaves} />
    </g>
  );
}

function wires() {
  const far = depths.at(-1)!;
  let d = '';
  for (const row of rows) d += between(project(row, 5.2, 0.8), project(row, 5.2, far));
  for (const depth of depths) {
    d += between(project(rows[0], 5.2, depth), project(rows.at(-1)!, 5.2, depth));
  }
  return d;
}

function Stringer() {
  const { x, y } = project(0.15, 0, 1.75);
  const hook = project(1, 5.2, 1.85);
  return (
    <g>
      <path className="tally-pole" d={line(x - 34, y - 62, hook.x, hook.y)} />
      <path className="tally-coat" d={`M${x - 22} ${y - 118}q22 -16 40 0l6 68h-50z`} />
      <path className="tally-dark" d={`M${x - 20} ${y - 52}h40l3 58h-15l-6 -44l-9 44h-15z`} />
      <path className="tally-limb" d={`M${x - 14} ${y - 106}L${x - 30} ${y - 74}`} />
      <path className="tally-limb" d={`M${x + 12} ${y - 108}L${x + 12} ${y - 140}`} />
      <circle className="tally-skin" cx={x - 2} cy={y - 138} r="13" />
      <path className="tally-dark" d={`M${x - 22} ${y - 142}q20 -20 40 0z`} />
      <path
        className="tally-dark"
        d={`M${x - 26} ${y + 6}h19v7h-23q0 -6 4 -7zM${x + 8} ${y + 6}h15q9 1 10 7h-25z`}
      />
    </g>
  );
}

/** The top garden at Overcrake, strung with a pole from the ground. */
export function HopGarden({ label }: { label?: string }) {
  return (
    <svg
      className="tally-art"
      viewBox="0 0 1200 520"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <path className="tally-sky" d="M0 0h1200v520h-1200z" />
      <path className="tally-hill" d="M0 236q170 -64 380 -22t420 -34t400 26v60h-1200z" />
      <path className="tally-field" d={box(0, horizon + 14, 1200, 260)} />
      <path className="tally-thin" d={wires()} />
      {[...depths].reverse().map((depth) => (
        <g key={depth}>
          {rows.map((row, index) => (
            <Bay key={row} row={row} depth={depth} index={index} />
          ))}
          {depth === 1.8 && <Stringer />}
        </g>
      ))}
    </svg>
  );
}
