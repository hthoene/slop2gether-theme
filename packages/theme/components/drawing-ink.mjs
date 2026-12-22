/** Turns stroke data into outlines. Works without a browser, for screens as well as SVG files. */

const nominal = 0.5;

/** Width of a tool at the given pressure, as a share of its size. */
const response = {
  pencil: (pressure) => 0.6 + 0.8 * pressure,
  ink: (pressure) => 0.25 + 1.5 * pressure,
};

export const lineWidth = ({ tool, size }, pressure = nominal) =>
  size * (response[tool]?.(pressure) ?? 1);

const isDot = (points) => points.length < 6;

function bend(line, from, control, to) {
  const [ax, ay] = [control[0] - from[0], control[1] - from[1]];
  const [bx, by] = [to[0] - control[0], to[1] - control[1]];
  const turn = Math.abs(Math.atan2(ax * by - ay * bx, ax * bx + ay * by));
  const steps = Math.max(1, Math.min(10, Math.ceil(turn / 0.16)));
  for (let step = 1; step <= steps; step++) {
    const t = step / steps;
    const [a, b, c] = [(1 - t) ** 2, 2 * t * (1 - t), t ** 2];
    line.push([0, 1, 2].map((i) => a * from[i] + b * control[i] + c * to[i]));
  }
}

/** The points as `[x, y, half width]`, joined by curves unless the stroke has sharp corners. */
function centerLine(stroke) {
  const { points, sharp } = stroke;
  const at = (i) => [points[i * 3], points[i * 3 + 1], lineWidth(stroke, points[i * 3 + 2]) / 2];
  const count = points.length / 3;
  const all = Array.from({ length: count }, (_, i) => at(i));
  if (sharp || count < 3) return all;
  const line = [all[0]];
  let from = all[0];
  for (let i = 1; i < count - 1; i++) {
    const to = i === count - 2 ? all[i + 1] : all[i].map((v, axis) => (v + all[i + 1][axis]) / 2);
    bend(line, from, all[i], to);
    from = to;
  }
  return line;
}

function circle(path, [x, y, radius]) {
  path.moveTo(x + radius, y);
  path.arc(x, y, radius, 0, 2 * Math.PI);
  path.closePath();
}

function closeRibbon(path, left, right) {
  if (left.length < 2) return;
  path.moveTo(...left[0]);
  for (const point of left.slice(1)) path.lineTo(...point);
  for (const point of right.reverse()) path.lineTo(...point);
  path.closePath();
}

/**
 * Fills a line of changing width. Every part runs clockwise, so overlaps stay filled. A turn that
 * is too tight for its width would fold the edge over, so it ends one part and starts the next.
 */
function traceRibbon(path, all) {
  const line = all.filter(
    ([x, y], i) => !i || Math.hypot(x - all[i - 1][0], y - all[i - 1][1]) > 0.02,
  );
  circle(path, line[0]);
  if (line.length < 2) return;
  circle(path, line.at(-1));
  let [left, right] = [[], []];
  let before;
  function edge([x, y, radius], nx, ny) {
    left.push([x + nx * radius, y + ny * radius]);
    right.push([x - nx * radius, y - ny * radius]);
  }
  for (let i = 0; i < line.length - 1; i++) {
    const [from, to] = [line[i], line[i + 1]];
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const next = { x: (to[1] - from[1]) / length, y: -(to[0] - from[0]) / length, length };
    if (!before) {
      edge(from, next.x, next.y);
    } else {
      const cosine = before.x * next.x + before.y * next.y;
      const tangent = Math.sqrt(Math.max(0, 1 - cosine) / Math.max(1e-6, 1 + cosine));
      if (cosine < 0.6 || from[2] * tangent > 0.9 * Math.min(before.length, length)) {
        edge(from, before.x, before.y);
        closeRibbon(path, left, right);
        circle(path, from);
        [left, right] = [[], []];
        edge(from, next.x, next.y);
      } else {
        const scale = 1 / (1 + cosine);
        edge(from, (before.x + next.x) * scale, (before.y + next.y) * scale);
      }
    }
    before = next;
  }
  edge(line.at(-1), before.x, before.y);
  closeRibbon(path, left, right);
}

function traceLine(path, { points, sharp }) {
  path.moveTo(points[0], points[1]);
  if (isDot(points)) return path.lineTo(points[0] + 0.01, points[1]);
  const last = points.length - 3;
  for (let i = 3; i <= last; i += 3) {
    const [x, y] = [points[i], points[i + 1]];
    if (sharp || i === last) {
      if (last === 3 || sharp) path.lineTo(x, y);
    } else {
      const end = i === last - 3 ? 1 : 0.5;
      const [endX, endY] = [x + (points[i + 3] - x) * end, y + (points[i + 4] - y) * end];
      path.quadraticCurveTo(x, y, endX, endY);
    }
  }
}

/** Pencil and ink change their width along the way. Wash and eraser are drawn as one broad line. */
export const hasOutline = ({ tool }) => tool in response;

/** Adds a stroke to a `Path2D` or any object with the same methods. */
export function traceStroke(path, stroke) {
  if (hasOutline(stroke)) traceRibbon(path, centerLine(stroke));
  else traceLine(path, stroke);
}

export function strokeBounds(stroke) {
  const { points } = stroke;
  let [left, top, right, bottom] = [Infinity, Infinity, -Infinity, -Infinity];
  let pressure = 0;
  for (let i = 0; i < points.length; i += 3) {
    left = Math.min(left, points[i]);
    right = Math.max(right, points[i]);
    top = Math.min(top, points[i + 1]);
    bottom = Math.max(bottom, points[i + 1]);
    pressure = Math.max(pressure, points[i + 2]);
  }
  const reach = lineWidth(stroke, pressure) / 2 + 1;
  return { left: left - reach, top: top - reach, right: right + reach, bottom: bottom + reach };
}

const round = (value) => Math.round(value * 100) / 100;

/** SVG path data for the same outline. */
export function strokePath(stroke) {
  let data = '';
  traceStroke(
    {
      moveTo: (x, y) => (data += `M${round(x)} ${round(y)}`),
      lineTo: (x, y) => (data += `L${round(x)} ${round(y)}`),
      quadraticCurveTo: (...to) => (data += `Q${to.map(round).join(' ')}`),
      closePath: () => (data += 'Z'),
      arc(x, y, radius) {
        const r = round(radius);
        const half = `A${r} ${r} 0 0 1 `;
        data +=
          half + `${round(x - radius)} ${round(y)}` + half + `${round(x + radius)} ${round(y)}`;
      },
    },
    stroke,
  );
  return data;
}

export const grainSize = 128;
/** Drawing units per speck. */
export const grainScale = 0.7;

function createGrain() {
  let seed = 7;
  const random = () => {
    seed = (seed * 48271) % 2147483647;
    return seed / 2147483647;
  };
  const raw = Array.from({ length: grainSize ** 2 }, random);
  const at = (x, y) =>
    raw[((y + grainSize) % grainSize) * grainSize + ((x + grainSize) % grainSize)];
  const levels = [];
  for (let y = 0; y < grainSize; y++) {
    for (let x = 0; x < grainSize; x++) {
      // Averaging neighbours across the edges makes soft specks and a tile without seams.
      const near = at(x - 1, y) + at(x + 1, y) + at(x, y - 1) + at(x, y + 1);
      const value = (2 * at(x, y) + near) / 6;
      levels.push(value > 0.6 ? 0 : value > 0.5 ? 1 : value > 0.4 ? 2 : 3);
    }
  }
  return levels;
}

let grain;

/** Rows of equally dark paper grain as `[x, y, length, opacity]` in one repeating tile. */
export function pencilGrain() {
  if (grain) return grain;
  const levels = createGrain();
  grain = [];
  for (let i = 0; i < levels.length; i++) {
    const last = grain.at(-1);
    const [x, y] = [i % grainSize, Math.floor(i / grainSize)];
    const opacity = [0.35, 0.7, 0.9, 1][levels[i]];
    if (x && last[3] === opacity) last[2]++;
    else grain.push([x, y, 1, opacity]);
  }
  return grain;
}
