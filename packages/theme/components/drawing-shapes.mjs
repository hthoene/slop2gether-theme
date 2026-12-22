/** Straight lines, boxes and ovals, drawn between two points or found in a freehand stroke. */

const pressure = 0.5;
const round = (value) => Math.round(value * 10) / 10;
const flat = (points) => points.flatMap(([x, y]) => [round(x), round(y), pressure]);

function box([left, top, right, bottom]) {
  const corners = [
    [left, top],
    [right, top],
    [right, bottom],
    [left, bottom],
    [left, top],
  ];
  return { points: corners, sharp: true };
}

function oval([left, top, right, bottom]) {
  const [x, y] = [(left + right) / 2, (top + bottom) / 2];
  const [width, height] = [(right - left) / 2, (bottom - top) / 2];
  const points = Array.from({ length: 41 }, (_, i) => {
    const angle = (i / 40) * 2 * Math.PI - Math.PI / 2;
    return [x + width * Math.cos(angle), y + height * Math.sin(angle)];
  });
  return { points };
}

/** `even` keeps lines to steps of 15 degrees and makes squares and circles. */
export function drawShape(shape, [x, y], to, even) {
  let [width, height] = [to[0] - x, to[1] - y];
  if (even && shape === 'line') {
    const step = Math.PI / 12;
    const angle = Math.round(Math.atan2(height, width) / step) * step;
    const length = Math.hypot(width, height);
    [width, height] = [length * Math.cos(angle), length * Math.sin(angle)];
  } else if (even) {
    const side = Math.max(Math.abs(width), Math.abs(height));
    [width, height] = [side * (Math.sign(width) || 1), side * (Math.sign(height) || 1)];
  }
  const end = [x + width, y + height];
  if (shape === 'line') return { points: flat([[x, y], end]), sharp: true };
  const area = [Math.min(x, end[0]), Math.min(y, end[1]), Math.max(x, end[0]), Math.max(y, end[1])];
  const { points, sharp } = (shape === 'rectangle' ? box : oval)(area);
  return { points: flat(points), ...(sharp && { sharp }) };
}

const turn = ([x, y], angle) => [
  x * Math.cos(angle) - y * Math.sin(angle),
  x * Math.sin(angle) + y * Math.cos(angle),
];

function extent(points) {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

/** The smallest box around the points at any angle. Nearly upright ones become upright. */
function fitBox(points) {
  const boxes = [];
  for (let degrees = 0; degrees < 90; degrees += 3) {
    const angle = (degrees * Math.PI) / 180;
    const area = extent(points.map((point) => turn(point, angle)));
    const upright = Math.min(degrees, 90 - degrees) < 9;
    const size = (area[2] - area[0]) * (area[3] - area[1]);
    boxes.push({ angle, area, size, rank: size * (degrees === 0 ? 0.9 : upright ? 1.2 : 1) });
  }
  return boxes.reduce((best, next) => (next.rank < best.rank ? next : best));
}

/** Finds a line, box or oval in a freehand stroke. Returns undefined for anything else. */
export function findShape(points) {
  const [first, last] = [points[0], points.at(-1)];
  const chord = Math.hypot(last[0] - first[0], last[1] - first[1]);
  let length = 0;
  let area = 0;
  let bow = 0;
  points.forEach(([x, y], i) => {
    const [nextX, nextY] = points[(i + 1) % points.length];
    if (i < points.length - 1) length += Math.hypot(nextX - x, nextY - y);
    area += (x * nextY - nextX * y) / 2;
    const cross = (last[0] - first[0]) * (y - first[1]) - (last[1] - first[1]) * (x - first[0]);
    bow = Math.max(bow, Math.abs(cross) / (chord || 1));
  });
  if (chord > 0.85 * length && bow < 0.14 * chord) return { shape: 'line' };
  if (chord > 0.22 * length) return;
  const fit = fitBox(points);
  const share = Math.abs(area) / fit.size;
  if (share < 0.66 || share > 1.1) return;
  const shape = share > 0.87 ? 'rectangle' : 'ellipse';
  const outline = shape === 'rectangle' ? box(fit.area) : oval(fit.area);
  return {
    shape,
    points: flat(outline.points.map((point) => turn(point, -fit.angle))),
    ...(outline.sharp && { sharp: true }),
  };
}
