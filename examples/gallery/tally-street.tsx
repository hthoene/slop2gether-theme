import { box, circle, growTree, line, randomFrom } from './tally-drawing';

type House = { x: number; width: number; eaves: number; roof: number; bays: number; tone: string };

const ground = 520;
const houses: House[] = [
  { x: -30, width: 250, eaves: 236, roof: 62, bays: 3, tone: 'b' },
  { x: 220, width: 190, eaves: 262, roof: 74, bays: 2, tone: 'c' },
  { x: 410, width: 280, eaves: 214, roof: 58, bays: 4, tone: 'a' },
  { x: 690, width: 200, eaves: 250, roof: 78, bays: 2, tone: 'b' },
  { x: 890, width: 340, eaves: 228, roof: 66, bays: 4, tone: 'c' },
];

const trees = [
  { x: 118, height: 262, alive: false, seed: 41 },
  { x: 352, height: 292, alive: true, seed: 77 },
  { x: 590, height: 246, alive: false, seed: 913 },
  { x: 826, height: 270, alive: false, seed: 2027 },
  { x: 1062, height: 300, alive: true, seed: 365 },
];

function windowsOf({ x, width, eaves, bays }: House) {
  const bay = width / bays;
  let glass = '';
  let frame = '';
  for (let index = 0; index < bays; index += 1) {
    for (const floor of [0, 1]) {
      const w = Math.min(38, bay * 0.5);
      const h = floor ? 62 : 70;
      const left = x + bay * (index + 0.5) - w / 2;
      const top = floor ? ground - 118 : eaves + 34;
      if (floor && index === bays - 1) continue;
      glass += box(left, top, w, h);
      frame += line(left, top + h / 2, left + w, top + h / 2);
      frame += line(left + w / 2, top, left + w / 2, top + h);
      frame += line(left - 5, top + h + 3, left + w + 5, top + h + 3);
    }
  }
  return { glass, frame };
}

function HouseFront(house: House) {
  const { x, width, eaves, roof, bays, tone } = house;
  const { glass, frame } = windowsOf(house);
  const bay = width / bays;
  const door = x + bay * (bays - 0.5) - 19;
  const chimney = x + width * 0.16;
  return (
    <g>
      <path className="tally-dark" d={box(chimney, eaves - roof - 26, 34, 60)} />
      <path
        className="tally-dark"
        d={`M${x} ${eaves}L${x + 16} ${eaves - roof}H${x + width - 16}L${x + width} ${eaves}z`}
      />
      <path className={`tally-wall-${tone}`} d={box(x, eaves, width, ground - eaves)} />
      <path className="tally-glass" d={glass} />
      <path className="tally-thin" d={frame + line(x, eaves + 8, x + width, eaves + 8)} />
      <path className="tally-dark" d={box(door, ground - 104, 38, 104)} />
      <path className="tally-thin" d={box(door + 6, ground - 96, 26, 34)} />
      <path className="tally-glass" d={box(door - 6, ground - 6, 50, 6)} />
    </g>
  );
}

function StreetTree({ x, height, alive, seed }: (typeof trees)[number]) {
  const base = ground + 44;
  const tree = growTree(x, base, height, alive, seed);
  const lean = alive ? 0 : 9;
  return (
    <g>
      <path className="tally-ground" d={`M${x - 38} ${base + 6}h76l-9 -14h-58z`} />
      <path className="tally-thin" d={line(x - 19, base, x - 19 - lean, base - height * 0.36)} />
      <path className="tally-stake" d={line(x - 19, base, x - 19 - lean, base - height * 0.36)} />
      <path
        className="tally-strap"
        d={line(x - 19 - lean * 0.8, base - height * 0.3, x, base - height * 0.3)}
      />
      {tree.wood.map(({ d, width }) => (
        <path key={width} className="tally-wood" d={d} strokeWidth={width} />
      ))}
      {alive && <path className="tally-leaf-dark" d={tree.shade} />}
      {alive && <path className="tally-leaf" d={tree.leaves} />}
    </g>
  );
}

function fallenLeaves() {
  const random = randomFrom(12);
  let d = '';
  for (const { x, alive } of trees) {
    if (alive) continue;
    for (let index = 0; index < 16; index += 1) {
      d += circle(x + random(-62, 62), ground + random(38, 58), random(1, 2.2));
    }
  }
  return d;
}

/** Corn Street, numbers 41 to 49. Two of these five trees are in leaf. */
export function CornStreet({ label }: { label?: string }) {
  return (
    <svg
      className="tally-art"
      viewBox="0 0 1200 640"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <path className="tally-sky" d="M0 0h1200v640h-1200z" />
      {houses.map((house) => (
        <HouseFront key={house.x} {...house} />
      ))}
      <path className="tally-pavement" d={box(0, ground, 1200, 66)} />
      <path className="tally-thin" d={line(0, ground, 1200, ground)} />
      <path className="tally-kerb" d={box(0, ground + 66, 1200, 9)} />
      <path className="tally-road" d={box(0, ground + 75, 1200, 60)} />
      <path className="tally-wood-fill" d={fallenLeaves()} />
      {trees.map((tree) => (
        <StreetTree key={tree.x} {...tree} />
      ))}
    </svg>
  );
}
