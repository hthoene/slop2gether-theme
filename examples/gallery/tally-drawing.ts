/** Small helpers for drawings that are described by numbers instead of image files. */
export function randomFrom(seed: number) {
  let state = seed;
  return (from = 0, to = 1) => {
    state = (state * 16807) % 2147483647;
    return from + (state / 2147483647) * (to - from);
  };
}

export type Random = ReturnType<typeof randomFrom>;

const r = (value: number) => Math.round(value * 10) / 10;

export const line = (x1: number, y1: number, x2: number, y2: number) =>
  `M${r(x1)} ${r(y1)}L${r(x2)} ${r(y2)}`;

export const box = (x: number, y: number, width: number, height: number) =>
  `M${r(x)} ${r(y)}h${r(width)}v${r(height)}h${r(-width)}z`;

export const circle = (x: number, y: number, radius: number) =>
  `M${r(x - radius)} ${r(y)}a${r(radius)} ${r(radius)} 0 1 0 ${r(2 * radius)} 0` +
  `a${r(radius)} ${r(radius)} 0 1 0 ${r(-2 * radius)} 0z`;

/** A pointed leaf that starts at x, y. */
export function leaf(x: number, y: number, angle: number, length: number, width = 0.55) {
  const tipX = x + Math.cos(angle) * length;
  const tipY = y + Math.sin(angle) * length;
  const sideX = (-Math.sin(angle) * length * width) / 1.4;
  const sideY = (Math.cos(angle) * length * width) / 1.4;
  const midX = (x + tipX) / 2;
  const midY = (y + tipY) / 2;
  return (
    `M${r(x)} ${r(y)}Q${r(midX + sideX)} ${r(midY + sideY)} ${r(tipX)} ${r(tipY)}` +
    `Q${r(midX - sideX)} ${r(midY - sideY)} ${r(x)} ${r(y)}z`
  );
}

export type Tree = { wood: { d: string; width: number }[]; leaves: string; shade: string };

/** Grows a young street tree. A dead one keeps its twigs, loses some ends and has no leaves. */
export function growTree(x: number, y: number, height: number, alive: boolean, seed: number): Tree {
  const random = randomFrom(seed);
  const levels = ['', '', '', '', ''];
  let leaves = '';
  let shade = '';

  function branch(fromX: number, fromY: number, angle: number, length: number, level: number) {
    const bend = random(-0.12, 0.12);
    const midX = fromX + Math.cos(angle + bend) * length * 0.55;
    const midY = fromY + Math.sin(angle + bend) * length * 0.55;
    const toX = fromX + Math.cos(angle) * length;
    const toY = fromY + Math.sin(angle) * length;
    levels[level] += `M${r(fromX)} ${r(fromY)}Q${r(midX)} ${r(midY)} ${r(toX)} ${r(toY)}`;
    if (alive && level > 1) {
      for (let index = 0; index < 9; index += 1) {
        const along = random(0.1, 1.15);
        const shape = leaf(
          fromX + Math.cos(angle) * length * along,
          fromY + Math.sin(angle) * length * along,
          random(0, Math.PI * 2),
          height * random(0.05, 0.085),
          0.75,
        );
        if (random() < 0.42) shade += shape;
        else leaves += shape;
      }
    }
    if (level === 4) return;
    const twigs = level === 0 ? 5 : 3;
    for (let index = 0; index < twigs; index += 1) {
      if (!alive && level > 1 && random() < 0.38) continue;
      const along = level === 0 ? 0.72 + index * 0.07 : random(0.5, 1);
      const side = index % 2 ? 1 : -1;
      const spread = level === 0 ? random(0.35, 0.75) : random(0.25, 0.7);
      const next = angle + (index === twigs - 1 ? random(-0.12, 0.12) : side * spread);
      branch(
        fromX + (toX - fromX) * along,
        fromY + (toY - fromY) * along,
        next,
        length * (level === 0 ? random(0.42, 0.55) : random(0.5, 0.72)),
        level + 1,
      );
    }
  }

  branch(x, y, -Math.PI / 2 + random(-0.03, 0.03), height * 0.56, 0);
  const widths = [0.034, 0.018, 0.01, 0.0065, 0.0045];
  return { wood: levels.map((d, index) => ({ d, width: widths[index] * height })), leaves, shade };
}
