import { place, points, smooth, type Hand, type Point } from './burl-hand';
import { across, draw } from './burl-sheet';
import { arrow, ink, inks, pencil, wash } from './burl-spoons';

const px = (points: readonly Point[], by = 4 / 3) =>
  points.map(([x, y]): Point => [x * by, y * by]);

export const shoreCrook = () =>
  draw(across, 41, ({ lines, notes, color }) => {
    const white = ink(6.5, inks.white);
    const upper: Point[] = points('92 176, 170 214, 270 236, 360 262, 450 272, 520 268');
    const bowl: Point[] = points('575 246, 630 238, 680 246, 690 262, 650 278, 594 300, 548 312');
    const lower: Point[] = points('500 300, 430 294, 350 276, 262 251, 166 230, 90 194, 84 182');
    const outline = smooth(px([...upper, ...bowl, ...lower]), true);
    color.fill(wash('#f2c14e', 26, 0.42), outline, 12);
    lines.trace('ink', white, outline, { press: 0.6 });
    lines.trace(
      'ink',
      ink(4, inks.white),
      smooth(px(points('560 270, 610 252, 662 254, 640 268, 590 286, 560 284, 560 270'))),
    );
    const serving: Point[] = points(`
      545 312, 600 352, 668 374, 716 430, 748 480, 764 540, 748 548, 736 494, 690 432, 642
      392, 588 372, 540 330, 545 312
    `);
    lines.trace('ink', ink(5, '#f2c14e'), smooth(px(serving)), { press: 0.55 });
    for (const [x, y, turn] of [
      [704, 226, 14],
      [66, 150, 24],
      [806, 404, 32],
    ] as const) {
      const cut = place(x * (4 / 3), y * (4 / 3), turn);
      for (const step of [-54, -22, 10, 42]) {
        notes.trace('ink', ink(6, '#ff7a55'), [cut([0, step]), cut([0, step + 18])]);
      }
    }
    const say = ink(5, inks.white);
    notes.write(say, 'the ladle is already in here', 150, 92, 38, 2);
    arrow(notes, points('420 112, 470 190, 440 300'), inks.white, 4.5);
    notes.write(say, 'stub makes the bowl', 730, 196, 32, 1);
    arrow(notes, points('850 216, 832 256, 848 304'), inks.white, 4.5);
    notes.write(ink(5, '#f2c14e'), 'long serving spoon', 520, 660, 34, -2);
    arrow(notes, points('760 622, 840 590, 880 560'), '#f2c14e', 4.5);
    notes.write(say, 'saw at the red marks. leave 3 cm', 92, 790, 32, -1);
    notes.write(say, 'dry it slowly, under the stairs', 92, 842, 32, -1);
  });

type Twig = { from: Point; angle: number; length: number; width: number; depth: number };

/** Grows a branch and everything on it, thinner with every fork. */
function grow(lines: Hand, sketch: Hand, { from, angle, length, width, depth }: Twig) {
  const bend = lines.spread(0.32);
  const at = (share: number): Point => {
    const turn = angle + bend * share;
    return [from[0] + Math.cos(turn) * length * share, from[1] + Math.sin(turn) * length * share];
  };
  const line = [0, 0.25, 0.5, 0.75, 1].map(at);
  if (width > 9) {
    const side = (sign: number): Point[] =>
      line.map(([x, y], i) => {
        const half = (width / 2) * (1 - i * 0.07) * sign;
        return [x - Math.sin(angle + bend) * half, y + Math.cos(angle + bend) * half];
      });
    lines.trace('ink', ink(4), smooth(side(1)), { waver: 1.6 });
    lines.trace('ink', ink(3.4), smooth(side(-1)), { waver: 1.6 });
    const shade = smooth(side(0.55), false, Math.round(length / 26));
    sketch.hatch(pencil(2.6, 0.75), shade, [width * 0.4, -width * 0.24]);
  } else {
    lines.trace('ink', ink(Math.max(1.6, width * 0.75)), smooth(line), { waver: 1.1 });
  }
  if (!depth) return;
  const count = depth > 4 ? 3 : 2;
  for (let i = 0; i < count; i++) {
    const share = i === count - 1 ? 1 : 0.55 + lines.random() * 0.3;
    const lean = (i - (count - 1) / 2) * 0.95 + lines.spread(0.22);
    // Pear branches turn towards the light.
    const next = angle + bend * share + lean;
    const up = next + (-Math.PI / 2 - next) * 0.26;
    grow(lines, sketch, {
      from: at(share),
      angle: up,
      length: length * (0.66 + lines.random() * 0.17),
      width: width * (0.55 + lines.random() * 0.12),
      depth: depth - 1,
    });
  }
}

export const pearTree = () =>
  draw({ width: 900, height: 1200 }, 5, ({ lines, sketch, color, notes }) => {
    color.trace(
      'wash',
      wash('#93a07a', 70, 0.4),
      smooth(points('60 1010, 320 986, 620 1004, 850 990')),
    );
    color.trace('wash', wash('#7d8a62', 40, 0.34), smooth(points('180 1042, 420 1024, 700 1046')));
    grow(lines, sketch, { from: [438, 1000], angle: -1.6, length: 232, width: 64, depth: 6 });
    lines.trace('ink', ink(4), smooth(points('352 1030, 392 1004, 404 960')));
    lines.trace('ink', ink(4), smooth(points('474 966, 486 1006, 540 1024')));
    sketch.hatch(
      pencil(3, 0.7),
      smooth(points('330 1040, 440 1032, 560 1042, 640 1036'), false, 9),
      [30, 7],
    );
    for (let i = 0; i < 26; i++) {
      const x = 90 + i * 29 + lines.spread(10);
      const y = 1012 + lines.spread(12);
      lines.trace('ink', ink(2), [
        [x, y],
        [x + lines.spread(7), y - 14 - lines.random() * 13],
      ]);
    }
    const saw = place(306, 676, -40);
    for (const step of [-46, -18, 10, 38]) {
      notes.trace('ink', ink(5, inks.brick), [saw([step, 0]), saw([step + 17, 0])]);
    }
    notes.write(ink(3.8, inks.brick), 'this one,', 60, 890, 27, -3);
    notes.write(ink(3.8, inks.brick), 'before the buds', 60, 930, 27, -3);
    arrow(notes, points('190 856, 214 780, 280 700'), inks.brick);
    notes.write(ink(4.6), "the henleys' pear, february", 80, 1118, 34, -1);
    notes.write(ink(3.4, inks.stone), 'they want two spoons for the branch', 82, 1164, 24, -1);
  });
