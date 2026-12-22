import type {
  AlignmentCommand,
  PathPoint,
  PathPosition,
  SelectionBox,
  VectorPath,
} from '@slop2gether/react';

export type Box = { x: number; y: number; width: number; height: number };

type Segment = [PathPosition, PathPosition, PathPosition, PathPosition];

function segments(path: VectorPath): Segment[] {
  return path.flatMap(({ points, closed }) =>
    points.flatMap((from, index): Segment[] => {
      const to = points[index + 1] ?? (closed ? points[0] : undefined);
      return to ? [[from, from.out ?? from, to.in ?? to, to]] : [];
    }),
  );
}

function cubic(a: number, b: number, c: number, d: number, t: number) {
  const s = 1 - t;
  return s * s * s * a + 3 * s * s * t * b + 3 * s * t * t * c + t * t * t * d;
}

/** Turning points of one coordinate along a curve. */
function extremes(a: number, b: number, c: number, d: number) {
  const x = d - a + 3 * (b - c);
  const y = 2 * (a - 2 * b + c);
  const z = b - a;
  const root = Math.sqrt(y * y - 4 * x * z);
  const times = Math.abs(x) < 1e-9 ? [-z / y] : [(-y + root) / (2 * x), (-y - root) / (2 * x)];
  return times.filter((t) => t > 0 && t < 1).map((t) => cubic(a, b, c, d, t));
}

export function pathBounds(paths: readonly VectorPath[]): Box | undefined {
  const points = paths.flat().flatMap((contour) => contour.points);
  if (!points.length) return;
  const curves = paths.flatMap(segments);
  const range = (axis: 'x' | 'y') => {
    const values = points.map((point) => point[axis]);
    for (const [a, b, c, d] of curves) values.push(...extremes(a[axis], b[axis], c[axis], d[axis]));
    return [Math.min(...values), Math.max(...values)];
  };
  const [left, right] = range('x');
  const [top, bottom] = range('y');
  return { x: left, y: top, width: right - left, height: bottom - top };
}

export function mapPath(path: VectorPath, change: (at: PathPosition) => PathPosition): VectorPath {
  return path.map((contour) => ({
    ...contour,
    points: contour.points.map((point): PathPoint => ({
      ...change(point),
      ...(point.in && { in: change(point.in) }),
      ...(point.out && { out: change(point.out) }),
      ...(point.smooth && { smooth: true }),
    })),
  }));
}

export function movePath(path: VectorPath, dx: number, dy: number) {
  return mapPath(path, ({ x, y }) => ({ x: x + dx, y: y + dy }));
}

/** Scales and turns a path the way its selection frame moved. */
export function transformPath(path: VectorPath, from: SelectionBox, to: SelectionBox) {
  const factor = from.width ? to.width / from.width : 1;
  const angle = (((to.angle ?? 0) - (from.angle ?? 0)) * Math.PI) / 180;
  const cos = Math.cos(angle) * factor;
  const sin = Math.sin(angle) * factor;
  return mapPath(path, (at) => {
    const x = at.x - from.x - from.width / 2;
    const y = at.y - from.y - from.height / 2;
    return {
      x: to.x + to.width / 2 + cos * x - sin * y,
      y: to.y + to.height / 2 + sin * x + cos * y,
    };
  });
}

export function rectanglePath({ x, y, width, height }: Box): VectorPath {
  const corner = (px: number, py: number) => ({ x: x + px * width, y: y + py * height });
  return [{ closed: true, points: [corner(0, 0), corner(1, 0), corner(1, 1), corner(0, 1)] }];
}

export function ellipsePath({ x, y, width, height }: Box): VectorPath {
  // Four quarter curves with this handle length match an ellipse to within 0.03 %.
  const reach = 0.5523;
  const at = (px: number, py: number) => ({
    x: x + ((px + 1) * width) / 2,
    y: y + ((py + 1) * height) / 2,
  });
  const point = (px: number, py: number, dx: number, dy: number): PathPoint => ({
    ...at(px, py),
    in: at(px - dx * reach, py - dy * reach),
    out: at(px + dx * reach, py + dy * reach),
    smooth: true,
  });
  return [
    {
      closed: true,
      points: [point(0, -1, 1, 0), point(1, 0, 0, 1), point(0, 1, -1, 0), point(-1, 0, 0, -1)],
    },
  ];
}

/** Where to move each box for an alignment command. */
export function arrange(boxes: readonly Box[], command: AlignmentCommand) {
  const across = ['left', 'centerX', 'right', 'spaceX'].includes(command);
  const [start, length] = across ? (['x', 'width'] as const) : (['y', 'height'] as const);
  const low = Math.min(...boxes.map((box) => box[start]));
  const high = Math.max(...boxes.map((box) => box[start] + box[length]));
  const order = [...boxes].sort((a, b) => a[start] + a[length] / 2 - b[start] - b[length] / 2);
  const gap =
    (high - low - boxes.reduce((sum, box) => sum + box[length], 0)) / (boxes.length - 1 || 1);
  let next = low;
  const spaced = new Map(
    order.map((box) => {
      const position = next;
      next += box[length] + gap;
      return [box, position];
    }),
  );
  return boxes.map((box) => {
    const position = {
      start: low,
      center: (low + high - box[length]) / 2,
      end: high - box[length],
      space: spaced.get(box)!,
    }[
      command === 'left' || command === 'top'
        ? 'start'
        : command === 'right' || command === 'bottom'
          ? 'end'
          : command.startsWith('center')
            ? 'center'
            : 'space'
    ];
    const by = position - box[start];
    return { dx: across ? by : 0, dy: across ? 0 : by };
  });
}

/** Finds the smallest shift that lines up any value with any target. */
export function snapAxis(values: readonly number[], targets: readonly number[], reach: number) {
  let best: { by: number; at: number } | undefined;
  for (const value of values) {
    for (const at of targets) {
      const by = at - value;
      if (Math.abs(by) <= reach && (!best || Math.abs(by) < Math.abs(best.by))) best = { by, at };
    }
  }
  return best;
}

function crossings(path: VectorPath) {
  // An open outline is filled as if a straight line closed it.
  const closed = path.map((contour) => ({ ...contour, closed: true }));
  return segments(closed).flatMap(([a, b, c, d]) => {
    const steps = a === b && c === d ? 1 : 10;
    return Array.from({ length: steps }, (_, step) => {
      const at = (t: number) => ({
        x: cubic(a.x, b.x, c.x, d.x, t),
        y: cubic(a.y, b.y, c.y, d.y, t),
      });
      return [at(step / steps), at((step + 1) / steps)] as const;
    });
  });
}

/**
 * Measures how hard the wind pushes on each side of the spindle. Every bit of area counts
 * with its distance from the spindle. Overlapping parts count once.
 */
export function windLeverage(paths: readonly VectorPath[], spindle: number, height: number) {
  const outlines = paths.map(crossings);
  const step = 2;
  let front = 0;
  let behind = 0;
  for (let y = step / 2; y < height; y += step) {
    const spans: [number, number][] = [];
    for (const lines of outlines) {
      const hits: number[] = [];
      for (const [from, to] of lines) {
        if (from.y <= y === to.y <= y) continue;
        hits.push(from.x + ((y - from.y) / (to.y - from.y)) * (to.x - from.x));
      }
      hits.sort((a, b) => a - b);
      for (let index = 0; index + 1 < hits.length; index += 2) {
        spans.push([hits[index], hits[index + 1]]);
      }
    }
    spans.sort((a, b) => a[0] - b[0]);
    let reached = -Infinity;
    for (const [from, to] of spans) {
      const start = Math.max(from, reached) - spindle;
      const end = to - spindle;
      if (end <= start) continue;
      reached = to;
      front += (Math.min(start, 0) ** 2 - Math.min(end, 0) ** 2) / 2;
      behind += (Math.max(end, 0) ** 2 - Math.max(start, 0) ** 2) / 2;
    }
  }
  return { front: front * step, behind: behind * step };
}
