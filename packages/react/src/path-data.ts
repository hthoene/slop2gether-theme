export type PathPosition = { x: number; y: number };

/** An anchor with optional curve handles. All positions use the drawing's own units. */
export type PathPoint = PathPosition & {
  /** Handle that shapes the segment arriving at this point. */
  in?: PathPosition;
  /** Handle that shapes the segment leaving this point. */
  out?: PathPosition;
  /** Keeps both handles on one line, so the curve passes through without a corner. */
  smooth?: boolean;
};

export type PathContour = { points: readonly PathPoint[]; closed: boolean };

/** One or more outlines filled together with the even-odd rule. Inner outlines cut holes. */
export type VectorPath = readonly PathContour[];

const near = (a: PathPosition, b: PathPosition) => Math.hypot(a.x - b.x, a.y - b.y) < 1e-6;

function collinear(point: PathPoint) {
  if (!point.in || !point.out) return false;
  const ax = point.x - point.in.x;
  const ay = point.y - point.in.y;
  const bx = point.out.x - point.x;
  const by = point.out.y - point.y;
  const length = Math.hypot(ax, ay) * Math.hypot(bx, by);
  return length > 0 && ax * bx + ay * by > 0 && Math.abs(ax * by - ay * bx) < length * 0.01;
}

type Curve = [PathPosition, PathPosition, PathPosition];

/** Splits an SVG arc into cubic curves of at most a quarter turn each. */
function arc(from: PathPosition, values: readonly number[], to: PathPosition): Curve[] {
  const [, , rotation, large, sweep] = values;
  let rx = Math.abs(values[0]);
  let ry = Math.abs(values[1]);
  if (!rx || !ry || near(from, to)) return near(from, to) ? [] : [[from, to, to]];
  const cos = Math.cos((rotation * Math.PI) / 180);
  const sin = Math.sin((rotation * Math.PI) / 180);
  const dx = (from.x - to.x) / 2;
  const dy = (from.y - to.y) / 2;
  const x = cos * dx + sin * dy;
  const y = cos * dy - sin * dx;
  const stretch = Math.max(1, Math.hypot(x / rx, y / ry));
  rx *= stretch;
  ry *= stretch;
  const reach = (rx * y) ** 2 + (ry * x) ** 2;
  const offset =
    Math.sqrt(Math.max(0, (rx * ry) ** 2 - reach) / reach) * (!large === !sweep ? -1 : 1);
  const cx = (offset * rx * y) / ry;
  const cy = (-offset * ry * x) / rx;
  const start = Math.atan2((y - cy) / ry, (x - cx) / rx);
  let turn = Math.atan2((-y - cy) / ry, (-x - cx) / rx) - start;
  if (sweep && turn < 0) turn += 2 * Math.PI;
  if (!sweep && turn > 0) turn -= 2 * Math.PI;
  const steps = Math.ceil(Math.abs(turn) / (Math.PI / 2) - 1e-9);
  const reachOut = (4 / 3) * Math.tan(turn / steps / 4);
  const at = (px: number, py: number) => ({
    x: cos * (cx + px * rx) - sin * (cy + py * ry) + (from.x + to.x) / 2,
    y: sin * (cx + px * rx) + cos * (cy + py * ry) + (from.y + to.y) / 2,
  });
  return Array.from({ length: steps }, (_, index): Curve => {
    const a = start + (turn * index) / steps;
    const b = start + (turn * (index + 1)) / steps;
    return [
      at(Math.cos(a) - reachOut * Math.sin(a), Math.sin(a) + reachOut * Math.cos(a)),
      at(Math.cos(b) + reachOut * Math.sin(b), Math.sin(b) - reachOut * Math.cos(b)),
      index === steps - 1 ? to : at(Math.cos(b), Math.sin(b)),
    ];
  });
}

const lengths: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7 };
const number = /^[\s,]*([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)/i;
const flag = /^[\s,]*([01])/;

/** Reads commands with their numbers. A command letter may be left out when it repeats. */
function* commands(data: string) {
  let rest = data.trim();
  let letter = '';
  while (rest) {
    const next = /^[\s,]*([a-z])/i.exec(rest);
    if (next) {
      letter = next[1];
      rest = rest.slice(next[0].length);
    } else if (!letter || letter.toUpperCase() === 'Z') {
      throw new SyntaxError('Unexpected path data: ' + rest.slice(0, 20));
    }
    const type = letter.toUpperCase();
    const values: number[] = [];
    if (type !== 'Z' && !lengths[type]) throw new SyntaxError('Unknown path command: ' + letter);
    while (values.length < (lengths[type] ?? 0)) {
      const isFlag = type === 'A' && (values.length === 3 || values.length === 4);
      const match = (isFlag ? flag : number).exec(rest);
      if (!match) throw new SyntaxError('Missing number after path command ' + letter);
      values.push(Number(match[1]));
      rest = rest.slice(match[0].length);
    }
    yield { type, relative: letter !== type, values };
    // Pairs after the first of a move draw lines.
    if (type === 'M') letter = letter === 'M' ? 'L' : 'l';
    rest = rest.trimStart();
  }
}

const mirror = (handle: PathPosition, at: PathPosition) => ({
  x: 2 * at.x - handle.x,
  y: 2 * at.y - handle.y,
});

function finish(points: PathPoint[], closed: boolean): PathContour {
  const first = points[0];
  const last = points[points.length - 1];
  if (points.length > 1 && near(first, last)) {
    points.pop();
    points[0] = { ...first, ...(last.in && { in: last.in }) };
    closed = true;
  }
  return {
    closed,
    points: points.map((point) => (collinear(point) ? { ...point, smooth: true } : point)),
  };
}

/** Converts every SVG path command to editable points. Throws a SyntaxError on invalid data. */
export function parsePath(data: string): VectorPath {
  const contours: PathContour[] = [];
  let points: PathPoint[] = [];
  let at: PathPosition = { x: 0, y: 0 };
  let start = at;
  let control: { type: string; position: PathPosition } | undefined;

  function end(closed: boolean) {
    if (points.length) contours.push(finish(points, closed));
    points = [];
  }
  function draw([a, b, to]: Curve) {
    if (!points.length) points.push({ ...at });
    const last = points.length - 1;
    if (!near(a, at)) points[last] = { ...points[last], out: { ...a } };
    points.push({ x: to.x, y: to.y, ...(!near(b, to) && { in: { ...b } }) });
    at = { x: to.x, y: to.y };
  }

  for (const { type, relative, values } of commands(data)) {
    if (!points.length && !contours.length && type !== 'M') {
      throw new SyntaxError('Path data must start with a move');
    }
    if (type === 'Z') {
      end(true);
      at = start;
      control = undefined;
      continue;
    }
    const origin = relative ? at : { x: 0, y: 0 };
    const pair = (index: number) => ({
      x: origin.x + values[index],
      y: origin.y + values[index + 1],
    });
    const to =
      type === 'H'
        ? { x: origin.x + values[0], y: at.y }
        : type === 'V'
          ? { x: at.x, y: origin.y + values[0] }
          : pair(values.length - 2);
    const reflected = (kind: string) =>
      control?.type === kind ? mirror(control.position, at) : at;
    if (type === 'M') {
      end(false);
      points = [{ ...to }];
      at = start = to;
    } else if (type === 'C' || type === 'S') {
      const second = pair(values.length - 4);
      draw([type === 'C' ? pair(0) : reflected('C'), second, to]);
      control = { type: 'C', position: second };
      continue;
    } else if (type === 'Q' || type === 'T') {
      const middle = type === 'Q' ? pair(0) : reflected('Q');
      const toward = (from: PathPosition) => ({
        x: from.x + (2 / 3) * (middle.x - from.x),
        y: from.y + (2 / 3) * (middle.y - from.y),
      });
      draw([toward(at), toward(to), to]);
      control = { type: 'Q', position: middle };
      continue;
    } else if (type === 'A') {
      arc(at, values, to).forEach(draw);
    } else {
      draw([at, to, to]);
    }
    control = undefined;
  }
  end(false);
  return contours;
}

/** Writes compact absolute SVG path data. Straight segments stay lines. */
export function formatPath(path: VectorPath, digits = 2) {
  const write = ({ x, y }: PathPosition) =>
    // Adding zero turns a rounded -0 into 0.
    `${Number(x.toFixed(digits)) + 0} ${Number(y.toFixed(digits)) + 0}`;
  return path
    .filter(({ points }) => points.length)
    .map(({ points, closed }) => {
      const segment = (from: PathPoint, to: PathPoint) =>
        from.out || to.in
          ? `C${write(from.out ?? from)} ${write(to.in ?? to)} ${write(to)}`
          : `L${write(to)}`;
      const lines = points.slice(1).map((point, index) => segment(points[index], point));
      const last = points[points.length - 1];
      // Z draws the closing line itself unless that segment is curved.
      if (closed && (last.out || points[0].in)) lines.push(segment(last, points[0]));
      return `M${write(points[0])}${lines.join('')}${closed ? 'Z' : ''}`;
    })
    .join('');
}
