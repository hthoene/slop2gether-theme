import { place, points, smooth, type Point } from './burl-hand';
import { across, draw, upright } from './burl-sheet';
import { arrow, drawSpoon, ink, inks, measure, pencil, wash, type Spoon } from './burl-spoons';

export const ladle = () =>
  draw(upright, 77, ({ sketch, lines, color, notes }) => {
    const rim: Point[] = points(`
      150 352, 205 306, 310 288, 410 304, 450 344, 404 384, 300 402, 196 390, 150 352
    `);
    const bowl: Point[] = points('150 352, 164 440, 226 516, 312 536, 398 508, 440 430, 450 344');
    const handleBack: Point[] = points('446 356, 520 330, 596 258, 664 168, 718 120');
    const handleFront: Point[] = points('440 420, 530 392, 622 300, 694 204, 744 148');
    const end: Point[] = points('718 120, 734 96, 768 92, 780 118, 744 148');
    sketch.trace(
      'pencil',
      pencil(2.6, 0.5),
      smooth(points('134 362, 190 292, 310 272, 430 290, 468 346')),
      { waver: 2.4 },
    );
    sketch.trace(
      'pencil',
      pencil(2.6, 0.5),
      smooth(points('140 372, 170 470, 240 540, 330 552, 420 510, 462 420')),
      { waver: 2.4 },
    );
    sketch.trace('pencil', pencil(2.4, 0.45), points('90 440, 800 60'), { waver: 1.6 });
    color.fill(wash(inks.ochre, 40, 0.34), smooth([...rim.slice(0, 5), ...[...bowl].reverse()]));
    color.fill(
      wash(inks.ochre, 22, 0.34),
      smooth([...handleBack, ...end, ...[...handleFront].reverse()]),
      -48,
    );
    color.fill(wash(inks.sepia, 30, 0.3), smooth(rim), -4);
    color.fill(
      wash(inks.sepia, 34, 0.16),
      smooth(points('196 470, 300 500, 404 460, 388 500, 312 526, 230 506, 196 470')),
    );
    lines.trace('ink', ink(4.5), smooth(rim), { waver: 1.3 });
    lines.trace('ink', ink(3), smooth(points('176 354, 228 324, 312 310, 396 322, 424 346')));
    lines.trace('ink', ink(5.5), smooth(bowl));
    lines.trace('ink', ink(5), smooth([...handleBack, ...end]));
    lines.trace('ink', ink(5.5), smooth([...handleFront].reverse()));
    lines.trace('ink', ink(3), smooth(points('744 116, 752 108, 762 114, 754 124, 744 116')));
    sketch.hatch(
      pencil(3, 0.8),
      smooth(points('190 330, 240 312, 312 304, 380 314, 420 336'), false, 4),
      [12, 34],
    );
    sketch.hatch(
      pencil(3, 0.7),
      smooth(points('176 440, 224 500, 300 524, 376 508'), false, 6),
      [30, -26],
    );
    for (const shift of [0, 14, 30]) {
      const grain: Point[] = [
        [470, 372 + shift],
        [560, 326 + shift * 0.7],
        [640, 232 + shift * 0.6],
        [716, 140 + shift * 0.4],
      ];
      sketch.trace('pencil', pencil(2.2, 0.65), smooth(grain));
    }

    const side = (y: number): Point[] => [
      [128, y],
      [150, y + 62],
      [214, y + 92],
      [290, y + 84],
      [338, y + 40],
      [420, y - 26],
      [540, y - 74],
      [690, y - 92],
      [782, y - 82],
    ];
    sketch.trace('pencil', pencil(2.4, 0.5), points('90 800, 820 800'));
    color.fill(
      wash(inks.ochre, 20, 0.34),
      smooth([
        ...side(800),
        [782, 734],
        [690, 726],
        [540, 744],
        [428, 794],
        [344, 852],
        [290, 902],
        [206, 908],
        [136, 868],
        [114, 800],
        [128, 800],
      ]),
    );
    lines.trace('ink', ink(4.5), smooth(side(800)));
    lines.trace(
      'ink',
      ink(5),
      smooth(
        points(`
      114 800, 136 868, 206 908, 290 902, 344 852, 428 794, 540 744, 690 726, 782 734, 796
      726, 782 718
    `),
      ),
    );
    lines.trace('ink', ink(4), points('112 800, 128 799'));
    sketch.hatch(
      pencil(2.8, 0.75),
      smooth(points('132 812, 156 868, 216 896, 286 888, 336 846'), false, 5),
      [-9, 9],
    );
    const red = inks.brick;
    measure(notes, [112, 972], [340, 972]);
    notes.write(ink(3.6, red), '9 cm', 190, 1012, 27);
    measure(notes, [340, 972], [796, 972]);
    notes.write(ink(3.6, red), '22 cm', 526, 1012, 27);
    measure(notes, [70, 800], [70, 908]);
    notes.write(ink(3.6, red), '4', 40, 866, 27);
    arrow(notes, points('486 578, 452 566, 426 504'), inks.navy);
    notes.write(ink(3.8, inks.navy), 'walls 5 mm, no less', 500, 588, 27, -2);
    notes.write(ink(3.8, inks.navy), 'soup for six in two rounds', 500, 630, 22, -2);
    notes.write(ink(4.6), "ladle for odile's kitchen", 80, 1106, 36, -1);
    notes.write(ink(3.4, inks.stone), 'crook no. 3, from the shore', 82, 1152, 24, -1);
  });

const eating: Spoon = {
  bowl: { length: 205, width: 142 },
  handle: { length: 480, neck: 30, end: 62 },
};

export const fourBowls = () =>
  draw(across, 12, (sheet) => {
    const { sketch, notes } = sheet;
    const kinds: [string, string, Spoon, string][] = [
      ['1', 'soup', { ...eating, bowl: { length: 200, width: 168 } }, inks.ochre],
      ['2', 'porridge', { ...eating, bowl: { length: 226, width: 136, fullest: 0.4 } }, '#a8744a'],
      [
        '3',
        'egg',
        { bowl: { length: 118, width: 84 }, handle: { length: 330, neck: 20, end: 40 } },
        inks.ochre,
      ],
      [
        '4',
        'jam',
        {
          bowl: { length: 150, width: 96, fullest: 0.36 },
          handle: { length: 520, neck: 24, end: 34 },
        },
        '#a8744a',
      ],
    ];
    kinds.forEach(([number, name, spoon, wood], i) => {
      const x = 178 + i * 278;
      const degrees = 90 + [-3, 2, -2, 3][i];
      drawSpoon(sheet, spoon, place(x, 118, degrees), { wood, degrees });
      notes.write(
        ink(4.2),
        `${number} ${name}`,
        x + [48, 52, 34, 34][i],
        [560, 600, 640, 680][i],
        30,
      );
    });
    arrow(notes, points('334 342, 316 308, 272 286'), inks.brick);
    notes.write(ink(3.6, inks.brick), 'spills', 316, 372, 26, -3);
    sketch.trace('pencil', pencil(4, 0.8), smooth(points('392 40, 470 24, 548 44, 556 82')));
    notes.write(ink(4.4, inks.leaf), 'this one for the market', 590, 60, 30, -1);
    arrow(notes, points('584 48, 556 54, 524 92'), inks.leaf);
  });

export const sideViews = () =>
  draw(across, 23, ({ sketch, lines, color, notes }) => {
    const kinds = [
      { y: 210, drop: 8, name: 'flat', remark: 'soup runs back up the handle' },
      { y: 470, drop: 46, name: 'a little crank', remark: 'good in the hand' },
      { y: 740, drop: 104, name: 'deep crank', remark: 'only from a bent branch' },
    ];
    for (const { y, drop, name, remark } of kinds) {
      const top: Point[] = [
        [120, y],
        [190, y + 12],
        [270, y + 14],
        [338, y],
        [430, y - drop * 0.55],
        [600, y - drop * 0.95],
        [860, y - drop],
        [1010, y - drop * 0.86],
      ];
      const under: Point[] = [
        [1010, y - drop * 0.86],
        [1024, y - drop * 0.86 + 14],
        [1006, y - drop * 0.86 + 24],
        [860, y - drop + 26],
        [610, y - drop * 0.9 + 30],
        [440, y - drop * 0.45 + 40],
        [340, y + 52],
        [240, y + 66],
        [160, y + 44],
        [120, y],
      ];
      sketch.trace('pencil', pencil(2.4, 0.5), [
        [80, y],
        [1090, y],
      ]);
      sketch.trace(
        'pencil',
        pencil(2.4, 0.5),
        under.map(([px, py]): Point => [px, py + 6]),
        { waver: 2.2 },
      );
      color.fill(wash(inks.ochre, 17, 0.34), smooth([...top, ...under]));
      lines.trace('ink', ink(4), smooth(top));
      lines.trace('ink', ink(5), smooth(under));
      const hollow = smooth([
        [140, y + 6],
        [190, y + 38],
        [262, y + 44],
        [328, y + 14],
      ]);
      for (let i = 0; i < hollow.length - 2; i += 3) {
        sketch.trace('pencil', pencil(2.2, 0.7), [hollow[i], hollow[i + 1]]);
      }
      sketch.hatch(
        pencil(2.6, 0.7),
        smooth(
          [
            [168, y + 42],
            [240, y + 58],
            [330, y + 48],
            [420, y - drop * 0.45 + 40],
          ],
          false,
          5,
        ),
        [12, -13],
      );
      notes.write(ink(4.2), name, 640, y + 66, 30);
      notes.write(ink(3.6, inks.stone), remark, 640, y + 104, 24);
    }
    measure(notes, [1100, 740], [1100, 636]);
    notes.write(ink(3.6, inks.brick), '3 cm', 1112, 700, 24);
    const heart: Point[] = points(`
      70 486, 54 462, 30 470, 36 500, 74 530, 104 494, 98 464, 76 466, 70 486
    `);
    notes.trace('ink', ink(4, inks.brick), smooth(heart));
  });
