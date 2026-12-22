import { place, points, smooth, type Point } from './burl-hand';
import { draw, upright } from './burl-sheet';
import { arrow, drawSpoon, ink, inks, measure, pencil, wash } from './burl-spoons';

export const handleEnds = () =>
  draw(upright, 58, ({ sketch, lines, color, notes }) => {
    const spots: [string, number, number][] = [
      ['acorn', 190, 150],
      ['little bird', 460, 150],
      ['hook', 720, 150],
      ['twist', 190, 660],
      ['ring', 460, 660],
      ['cut facets', 720, 660],
    ];
    const heads: ((at: ReturnType<typeof place>) => Point[][])[] = [
      (at) => [
        smooth(points('-34 74, -46 50, -30 26, 0 18, 30 26, 46 50, 34 74')).map(at),
        smooth(points('-34 74, -38 116, -22 156, 0 172, 22 156, 38 116, 34 74')).map(at),
        smooth(points('-44 56, -20 72, 0 76, 20 72, 44 56')).map(at),
        points('0 18, 5 0').map(([x, y]) => at([x, y])),
      ],
      (at) => [
        smooth(
          points(`
      -28 172, -56 128, -58 86, -30 60, 4 74, 30 48, 54 48, 72 62, 62 74, 62 100, 36 144,
      22 172
    `),
        ).map(at),
        smooth(points('-52 100, -20 98, 8 112, -10 134, -42 132')).map(at),
        smooth(points('50 62, 53 60, 54 64, 51 65, 50 62')).map(at),
        smooth(points('-58 86, -82 66, -86 48, -54 62, -30 60')).map(at),
      ],
      (at) => [
        smooth(
          points(`
      -20 172, -22 104, -14 54, 18 24, 54 40, 60 78, 40 88, 36 64, 20 56, 16 100, 20 172
    `),
        ).map(at),
      ],
      (at) => [
        smooth(
          points(`
      -20 172, -28 130, -14 96, -28 62, -16 26, 0 14, 16 26, 28 62, 14 96, 28 130, 20 172
    `),
        ).map(at),
        ...[34, 68, 104, 140].map((y) =>
          smooth([
            [-22, y + 14],
            [0, y + 4],
            [22, y - 12],
          ]).map(at),
        ),
      ],
      (at) => [
        smooth(
          points(`
      -18 172, -22 132, -50 102, -52 54, -20 20, 20 20, 52 54, 50 102, 22 132, 18 172
    `),
        ).map(at),
        smooth(points('-24 62, 0 42, 24 62, 22 90, 0 104, -22 90, -24 62')).map(at),
      ],
      (at) => [
        points('-22 172, -34 96, -26 48, 0 20, 26 48, 34 96, 22 172').map(([x, y]) => at([x, y])),
        points('0 20, -9 70, 0 172').map(([x, y]) => at([x, y])),
        points('-34 96, -9 70, 20 60').map(([x, y]) => at([x, y])),
      ],
    ];
    spots.forEach(([name, x, y], i) => {
      const at = place(x, y, [-4, 3, 2, -3, 2, 4][i], 1.12);
      const parts = heads[i](at);
      const stem: Point[] = points('-20 172, -17 250, -15 330');
      const other = stem.map(([sx, sy]): Point => [-sx, sy]);
      sketch.trace('pencil', pencil(2.4, 0.5), [at([0, -16]), at([0, 350])]);
      sketch.trace(
        'pencil',
        pencil(2.4, 0.5),
        parts[0].map(([px, py]): Point => [px + 4, py - 4]),
        { waver: 2.4 },
      );
      color.fill(wash(i % 2 ? '#a8744a' : inks.ochre, 24, 0.34), parts[0], 90);
      if (i === 0) color.fill(wash(inks.sepia, 24, 0.3), parts[1], 90);
      color.fill(
        wash(i % 2 ? '#a8744a' : inks.ochre, 15, 0.34),
        [...stem, ...[...other].reverse()].map(at),
        90,
      );
      for (const part of parts) lines.trace('ink', ink(part === parts[0] ? 5 : 3.4), part);
      lines.trace('ink', ink(4.5), smooth(stem).map(at));
      lines.trace('ink', ink(4.5), smooth(other).map(at));
      const shade = Array.from({ length: 13 }, (_, k): Point => at([15 - k * 0.2, 176 + k * 11]));
      sketch.hatch(pencil(2.6, 0.75), shade, [-13, 9]);
      sketch.trace('pencil', pencil(2, 0.6), smooth(points('-6 190, -8 250, -4 320')).map(at));
      notes.write(ink(4), name, x - 26 - name.length * 4, y + 424, 28);
    });
    const tick: Point[] = points('536 1066, 550 1084, 550 1084, 586 1036');
    notes.trace('ink', ink(6, inks.leaf), tick);
    notes.write(ink(3.8, inks.brick), 'breaks at the neck', 540, 60, 24, -2);
    arrow(notes, points('640 76, 610 220, 492 338'), inks.brick);
    notes.write(ink(4, inks.leaf), 'hangs on a nail', 330, 1140, 25, -1);
  });

export const knives = () =>
  draw({ width: 1200, height: 900 }, 31, ({ lines, sketch, color, notes }) => {
    const grip = (at: (point: Point) => Point, length: number, tint: string, degrees: number) => {
      const outline = smooth(
        [
          [0, -20],
          [length * 0.3, -29],
          [length * 0.65, -26],
          [length, -30],
          [length + 12, 0],
          [length, 30],
          [length * 0.65, 26],
          [length * 0.3, 31],
          [0, 22],
        ].map(([x, y]) => at([x, y])),
        true,
      );
      color.fill(wash(tint, 24, 0.36), outline, degrees);
      color.fill(
        wash(inks.sepia, 16, 0.2),
        smooth(
          [
            [8, 8],
            [length * 0.5, 14],
            [length, 14],
            [length, 27],
            [length * 0.5, 24],
            [8, 20],
          ].map(([x, y]) => at([x, y])),
        ),
        degrees,
      );
      lines.trace('ink', ink(5), outline);
      for (const y of [-12, -2, 9]) {
        sketch.trace(
          'pencil',
          pencil(2, 0.65),
          smooth(
            [
              [18, y],
              [length * 0.4, y - 4],
              [length * 0.7, y + 2],
              [length - 12, y - 1],
            ].map(([x, y]) => at([x, y])),
          ),
        );
      }
    };
    const sloyd = place(720, 190, 4);
    grip(sloyd, 330, inks.ochre, 4);
    const blade: Point[] = points(
      '0 -15, -120 -18, -250 -12, -318 12, -318 12, -240 20, -110 20, 0 18',
    );
    color.fill(wash('#9fb2bb', 14, 0.45), smooth(blade).map(sloyd), 4);
    lines.trace('ink', ink(4.5), smooth(blade).map(sloyd));
    lines.trace('ink', ink(2.4), smooth(points('-300 8, -200 7, -60 8, -4 7')).map(sloyd));

    const hook = place(730, 470, -5);
    grip(hook, 350, '#a8744a', -5);
    const outer: Point[] = points(
      '0 -12, -110 -14, -190 -34, -236 -86, -214 -140, -158 -148, -126 -118',
    );
    const inner: Point[] = points(
      '-126 -118, -160 -124, -194 -112, -206 -82, -172 -46, -100 4, 0 12',
    );
    color.trace(
      'wash',
      wash('#9fb2bb', 18, 0.45),
      smooth(points('-4 0, -108 -4, -184 -38, -220 -86, -204 -126, -160 -136')).map(hook),
    );
    lines.trace('ink', ink(4.5), smooth(outer).map(hook));
    lines.trace('ink', ink(3.6), smooth(inner).map(hook));

    const axe = place(600, 720, 7);
    const haft: Point[] = points(`
      -60 -14, 120 -18, 280 -12, 420 -22, 482 -30, 494 8, 430 20, 280 14, 120 12, -60 16
    `);
    color.fill(wash(inks.ochre, 17, 0.36), smooth(haft).map(axe), 7);
    lines.trace('ink', ink(4.5), smooth(haft).map(axe));
    const head: Point[] = points(`
      -34 -32, -88 -34, -100 -22, -112 24, -166 112, -166 112, -104 134, -40 122, -40 122,
      -42 60, -28 28, -34 -32
    `);
    color.fill(wash('#8d9aa3', 34, 0.5), smooth(head).map(axe), 7);
    lines.trace('ink', ink(5), smooth(head).map(axe));
    lines.trace('ink', ink(2.6), smooth(points('-150 96, -104 114, -48 106')).map(axe));
    sketch.hatch(
      pencil(2.6, 0.75),
      smooth(
        points('-96 0, -116 48, -146 92').map((p) => axe(p as Point)),
        false,
        6,
      ),
      [24, -7],
    );
    sketch.hatch(
      pencil(2.6, 0.7),
      smooth(points('440 250, 660 264, 1040 282'), false, 12),
      [26, 5],
    );
    sketch.hatch(
      pencil(2.6, 0.7),
      smooth(points('730 520, 880 512, 1080 498'), false, 12),
      [26, 4],
    );

    notes.write(ink(4.2), 'straight knife', 90, 116, 32);
    notes.write(ink(3.5, inks.stone), 'handles and backs', 90, 154, 24);
    notes.write(ink(4.2), 'hook knife', 90, 440, 32);
    notes.write(ink(3.5, inks.stone), 'always across the grain', 90, 480, 24);
    notes.write(ink(4.2), 'small axe', 90, 740, 32);
    notes.write(ink(3.5, inks.stone), '600 g is plenty', 90, 780, 24);
    notes.write(ink(3.8, inks.brick), 'strop before every bowl', 690, 318, 24, -3);
    arrow(notes, points('682 312, 640 316, 604 336'), inks.brick);
  });

export const marketRack = () =>
  draw({ width: 1200, height: 900 }, 64, (sheet) => {
    const { lines, sketch, color, notes } = sheet;
    const board = (y: number) => {
      const plank: Point[] = [
        [130, y],
        [1070, y - 6],
        [1072, y + 30],
        [130, y + 36],
        [130, y],
      ];
      color.fill(wash('#a8744a', 24, 0.4), plank);
      lines.trace('ink', ink(4.5), plank, { waver: 1.6 });
      sketch.trace(
        'pencil',
        pencil(2, 0.6),
        smooth([
          [150, y + 14],
          [420, y + 9],
          [760, y + 14],
          [1050, y + 8],
        ]),
      );
    };
    for (const x of [164, 1010]) {
      const post: Point[] = [
        [x, 96],
        [x + 30, 96],
        [x + 32, 800],
        [x - 2, 800],
        [x, 96],
      ];
      color.fill(wash('#a8744a', 24, 0.32), post);
      lines.trace('ink', ink(4.5), post, { waver: 1.6 });
      lines.trace('ink', ink(4.5), [
        [x - 44, 800],
        [x + 76, 800],
        [x + 82, 826],
        [x - 50, 826],
        [x - 44, 800],
      ]);
    }
    board(150);
    board(588);
    const row = [118, 132, 104, 122, 108, 134, 114];
    row.forEach((length, i) => {
      const x = 266 + i * 112;
      const total = 278 + (i % 3) * 18;
      const spoon = {
        bowl: { length, width: 66 + (i % 3) * 10, fullest: 0.55 },
        handle: { length: total - length, neck: 17, end: 28 },
      };
      const wood = [inks.ochre, '#a8744a', '#d3b27a'][i % 3];
      const degrees = -90 + sketch.spread(3);
      drawSpoon(sheet, spoon, place(x, 186 + total, degrees), { wood, degrees });
      lines.trace(
        'ink',
        ink(3),
        smooth([
          [x - 7, 170],
          [x, 158],
          [x + 8, 170],
          [x + 2, 192],
        ]),
      );
    });
    const cups = [
      [300, 82],
      [430, 96],
      [566, 74],
    ];
    for (const [x, height] of cups) {
      const top = 588 - height;
      const cup: Point[] = [
        [x - 40, top],
        [x - 34, 586],
        [x + 34, 586],
        [x + 40, top],
      ];
      color.fill(wash('#d3b27a', 24, 0.45), cup);
      lines.trace('ink', ink(4), smooth(cup));
      lines.trace(
        'ink',
        ink(3),
        smooth([
          [x - 40, top],
          [x, top - 11],
          [x + 40, top],
          [x, top + 11],
          [x - 40, top],
        ]),
      );
      sketch.hatch(
        pencil(2.4, 0.7),
        smooth(
          [
            [x + 8, top + 26],
            [x + 4, 556],
          ],
          false,
          7,
        ),
        [24, -9],
      );
    }
    notes.write(ink(3.8, inks.navy), 'butter knives lie here', 660, 556, 26, -1);
    sketch.trace('pencil', pencil(3, 0.7), smooth(points('680 580, 820 572, 960 580')));
    measure(notes, [130, 862], [1072, 862]);
    notes.write(ink(3.8, inks.brick), '94 cm, fits the car', 480, 850, 26);
    notes.write(ink(4.6), 'rack for the may market', 250, 700, 34, -1);
    notes.write(ink(3.6, inks.stone), 'comes apart without screws', 252, 746, 25, -1);
  });
