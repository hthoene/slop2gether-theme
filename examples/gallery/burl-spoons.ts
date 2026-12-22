import { place, smooth, type Hand, type Point } from './burl-hand';

export const inks = {
  pencil: '#3f3c39',
  black: '#1d1c1f',
  sepia: '#6d4527',
  ochre: '#c08a3e',
  brick: '#b0442f',
  navy: '#2c4a80',
  water: '#3f8296',
  leaf: '#4f7a3a',
  stone: '#8d877d',
  white: '#ffffff',
} as const;

export const pencil = (size = 3, opacity = 0.75) => ({ color: inks.pencil, size, opacity });
export const ink = (size = 4, color: string = inks.black) => ({ color, size });
export const wash = (color: string, size: number, opacity = 0.3) => ({ color, size, opacity });

export type Spoon = {
  bowl: { length: number; width: number; fullest?: number };
  handle: { length: number; neck: number; end: number };
};

/** Half of the outline from the tip of the bowl to the end of the handle, along x. */
function halfOutline({ bowl, handle }: Spoon): Point[] {
  const { length, width, fullest = 0.45 } = bowl;
  const { neck, end } = handle;
  const total = length + handle.length;
  return [
    [0, 0],
    [length * 0.05, width * 0.24],
    [length * 0.2, width * 0.42],
    [length * fullest, width * 0.5],
    [length * 0.78, width * 0.36],
    [length * 0.97, neck * 0.75],
    [length * 1.12, neck * 0.5],
    [length + handle.length * 0.45, (neck + end) * 0.24],
    [total - end * 0.8, end * 0.5],
    [total - end * 0.15, end * 0.4],
    [total, 0],
  ];
}

export function spoonOutline(spoon: Spoon): Point[] {
  const half = halfOutline(spoon);
  const back = half.slice(1, -1).reverse();
  return smooth([...half, ...back.map(([x, y]): Point => [x, -y])], true);
}

const oval = (x: number, y: number, width: number, height: number): Point[] =>
  smooth(
    Array.from({ length: 12 }, (_, i): Point => {
      const angle = (i / 12) * 2 * Math.PI - 2;
      return [x + (width / 2) * Math.cos(angle), y + (height / 2) * Math.sin(angle)];
    }),
    true,
    4,
  );

/** A spoon from above with its center line, the hollow and the grain of the wood. */
export function drawSpoon(
  paper: { sketch: Hand; lines: Hand; color: Hand },
  spoon: Spoon,
  at: ReturnType<typeof place>,
  { wood = inks.ochre as string, degrees = 0 } = {},
) {
  const { sketch, lines, color } = paper;
  const { bowl, handle } = spoon;
  const total = bowl.length + handle.length;
  const outline = spoonOutline(spoon);
  const hollow = oval(bowl.length * 0.47, 0, bowl.length * 0.78, bowl.width * 0.76);
  const loose = outline.map(([x, y]): Point => [x * 1.01 - 2, y * 1.05]);
  sketch.trace(
    'pencil',
    pencil(2.5, 0.5),
    [
      [-34, 0],
      [total + 40, 0],
    ].map(([x, y]) => at([x, y])),
  );
  sketch.trace('pencil', pencil(2.5, 0.55), loose.map(at), { waver: 2 });
  color.fill(wash(wood, bowl.width * 0.24, 0.34), outline.map(at), degrees + 90);
  color.fill(wash(inks.sepia, bowl.width * 0.2, 0.2), hollow.map(at), degrees + 90);
  lines.trace('ink', ink(4.5), outline.map(at));
  lines.trace('ink', ink(2.6), hollow.map(at), { waver: 1.2 });
  const shade = Array.from({ length: 13 }, (_, i): Point => {
    const angle = -2.7 + (i / 12) * 2.1;
    const [x, y] = [Math.cos(angle) * bowl.length * 0.37, Math.sin(angle) * bowl.width * 0.36];
    return at([bowl.length * 0.47 + x, y]);
  });
  const [ox, oy] = at([0, 0]);
  const [dx, dy] = at([bowl.width * 0.1, bowl.width * 0.17]);
  sketch.hatch(pencil(2.6, 0.75), shade, [dx - ox, dy - oy]);
  for (const side of [-0.5, 0.1, 0.55]) {
    const from = bowl.length * (1.2 + sketch.random() * 0.15);
    const to = total - handle.end * (0.5 + sketch.random() * 0.8);
    const y = (x: number) => side * (handle.neck + ((handle.end - handle.neck) * x) / total) * 0.55;
    const grain = smooth(
      [from, from + (to - from) * 0.4, from + (to - from) * 0.7, to].map((x): Point => [x, y(x)]),
    );
    sketch.trace('pencil', pencil(2, 0.6), grain.map(at));
  }
}

/** A dimension line with ticks at both ends. */
export function measure(hand: Hand, from: Point, to: Point, color: string = inks.brick) {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const length = Math.hypot(dx, dy);
  const [nx, ny] = [(-dy / length) * 11, (dx / length) * 11];
  hand.trace('ink', ink(2.4, color), [from, to], { waver: 0.6 });
  for (const [x, y] of [from, to]) {
    hand.trace('ink', ink(2.6, color), [
      [x - nx, y - ny],
      [x + nx, y + ny],
    ]);
  }
}

/** A curved arrow that points at something. */
export function arrow(hand: Hand, points: readonly Point[], color: string = inks.brick, size = 3) {
  const line = smooth(points);
  hand.trace('ink', ink(size, color), line);
  const [end, before] = [line.at(-1)!, line.at(-5)!];
  const angle = Math.atan2(end[1] - before[1], end[0] - before[0]);
  const wing = (turn: number): Point => [
    end[0] - 17 * Math.cos(angle + turn),
    end[1] - 17 * Math.sin(angle + turn),
  ];
  hand.trace('ink', ink(size, color), [wing(0.45), end, end, wing(-0.45)], { waver: 0.3 });
}
