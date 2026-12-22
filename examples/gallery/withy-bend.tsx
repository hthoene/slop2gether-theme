type Hours = readonly [opens: number, closes: number];

export type MuseumPlace = {
  id: string;
  name: string;
  category: string;
  x: number;
  y: number;
  minutes: number;
  access: string;
  stepFree: boolean;
  hours: Hours | null;
  today: string;
  keywords?: string;
};

const at = (hour: number, minute = 0) => hour * 60 + minute;
const day: Hours = [at(10), at(17)];

export const categories = [
  { id: 'crafts', label: 'Crafts', path: 'M5 7V4h10l4 4h-4v2H5zM9 10v10h3V10' },
  { id: 'houses', label: 'Houses', path: 'M4 11.5 12 4l8 7.5M6 10v10h12V10M10 20v-6h4v6' },
  { id: 'food', label: 'Food', path: 'M4 8h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 10h4v5h-4.5' },
  { id: 'gardens', label: 'Gardens', path: 'M5 19C4 9 9 4 20 4c0 11-5 16-15 15ZM5 19l8-8' },
  {
    id: 'toilets',
    label: 'Toilets',
    path:
      'M7 3a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3ZM17 3a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z' +
      'M4 9h6v6H8.5v6h-3v-6H4zM17 9l-3.5 7h2v5h3v-5h2z',
  },
  { id: 'help', label: 'Help', path: 'M12 4.5v.5M8.5 10H12v9.5M7.5 19.5h9' },
];

export const places: MuseumPlace[] = [
  {
    id: 'tickets',
    name: 'Ferry Gate ticket office',
    category: 'help',
    x: 92,
    y: 400,
    minutes: 0,
    access: 'Level from the tram stop. Low counter at window 2.',
    stepFree: true,
    hours: [at(9, 45), at(16, 30)],
    today: 'Last tickets at 16:30. Lost property is kept here.',
    keywords: 'entrance exit lost property',
  },
  {
    id: 'chairs',
    name: 'Wheelchairs and lockers',
    category: 'help',
    x: 92,
    y: 400,
    minutes: 0,
    access: 'Automatic door on the river side of the gatehouse.',
    stepFree: true,
    hours: [at(9, 45), at(17, 15)],
    today: '3 of 5 wheelchairs are free. Lockers take a €1 coin back.',
    keywords: 'cloakroom luggage gatehouse',
  },
  {
    id: 'gate-toilets',
    name: 'Toilets at Ferry Gate',
    category: 'toilets',
    x: 118,
    y: 442,
    minutes: 1,
    access: 'Wheelchair cabin with a rail on the left. Baby changing.',
    stepFree: true,
    hours: [at(9, 45), at(17, 30)],
    today: 'Cleaned every hour.',
    keywords: 'WC accessible baby',
  },
  {
    id: 'basket',
    name: 'Osier Shed',
    category: 'crafts',
    x: 292,
    y: 298,
    minutes: 4,
    access: 'Gravel path, level door.',
    stepFree: true,
    hours: day,
    today: 'Weave a willow fish with Ada Brook, every half hour. €4.',
    keywords: 'basket weaving willow children',
  },
  {
    id: 'smithy',
    name: 'Kettle Lane Smithy',
    category: 'crafts',
    x: 424,
    y: 262,
    minutes: 5,
    access: 'One step of 14 cm. The forge can be seen from the yard.',
    stepFree: false,
    hours: [at(10), at(15)],
    today: 'Forging gate hooks until 15:00.',
    keywords: 'blacksmith iron forge',
  },
  {
    id: 'press',
    name: 'Handbill Press',
    category: 'crafts',
    x: 498,
    y: 330,
    minutes: 6,
    access: 'Ramp on the bakehouse side.',
    stepFree: true,
    hours: [at(14), at(16, 30)],
    today: 'Set your name in wooden type from 14:00.',
    keywords: 'printing letterpress type',
  },
  {
    id: 'bakehouse',
    name: 'Village Bakehouse',
    category: 'food',
    x: 556,
    y: 296,
    minutes: 7,
    access: 'Level hatch for orders. Two steps inside.',
    stepFree: true,
    hours: [at(10, 30), at(15, 30)],
    today: 'Rye loaves come out at 14:15. Plum buns €2.80.',
    keywords: 'bread cake snack',
  },
  {
    id: 'school',
    name: 'Schoolroom of 1908',
    category: 'houses',
    x: 356,
    y: 432,
    minutes: 5,
    access: 'Three steps. Handrail on both sides.',
    stepFree: false,
    hours: day,
    today: 'Slate lesson for visitors at 15:00, 25 seats.',
    keywords: 'lesson classroom children',
  },
  {
    id: 'weaver',
    name: 'Weaver’s Cottage',
    category: 'houses',
    x: 560,
    y: 446,
    minutes: 8,
    access: 'Level kitchen. The loom loft has a steep ladder.',
    stepFree: true,
    hours: day,
    today: 'The stove is lit. Oat cakes to taste until they run out.',
    keywords: 'loom kitchen 1780',
  },
  {
    id: 'ropewalk',
    name: 'Long Ropewalk',
    category: 'crafts',
    x: 402,
    y: 78,
    minutes: 9,
    access: 'Level floor, 92 m long. The footbridge has a 6% slope.',
    stepFree: true,
    hours: [at(11), at(16)],
    today: 'Twist a skipping rope at 14:00 and 15:00.',
    keywords: 'rope children',
  },
  {
    id: 'tannery',
    name: 'Bark Tannery',
    category: 'houses',
    x: 190,
    y: 72,
    minutes: 11,
    access: 'Uneven cobbles and a high threshold.',
    stepFree: false,
    hours: null,
    today: 'Closed for roof repairs until 2 August.',
    keywords: 'leather',
  },
  {
    id: 'mill',
    name: 'Bend Watermill',
    category: 'crafts',
    x: 772,
    y: 352,
    minutes: 11,
    access: 'Level wheel gallery. 18 steps to the stone floor.',
    stepFree: true,
    hours: day,
    today: 'The wheel turns at 14:00 and 16:00 for 20 minutes.',
    keywords: 'flour water wheel grain',
  },
  {
    id: 'tearoom',
    name: 'Mill Tearoom',
    category: 'food',
    x: 730,
    y: 424,
    minutes: 11,
    access: 'Level entrance, two tables with knee space.',
    stepFree: true,
    hours: day,
    today: 'Barley soup €6.50. Hot food until 15:00.',
    keywords: 'coffee cake lunch cafe vegan',
  },
  {
    id: 'mill-toilets',
    name: 'Toilets behind the mill',
    category: 'toilets',
    x: 690,
    y: 458,
    minutes: 11,
    access: 'Changing Place with ceiling hoist. Ask the tearoom for the key.',
    stepFree: true,
    hours: day,
    today: 'All cabins in use.',
    keywords: 'WC accessible hoist changing place baby',
  },
  {
    id: 'sawpit',
    name: 'Saw Pit and Boatyard',
    category: 'crafts',
    x: 928,
    y: 250,
    minutes: 15,
    access: 'Grass track after the mill bridge, soft when wet.',
    stepFree: false,
    hours: [at(11), at(16)],
    today: 'Planking a river punt. Mind the saw at 14:30.',
    keywords: 'boat wood timber',
  },
  {
    id: 'orchard',
    name: 'Cider Orchard',
    category: 'gardens',
    x: 850,
    y: 640,
    minutes: 16,
    access: 'Mown grass, gentle slope.',
    stepFree: true,
    hours: [at(10), at(17, 30)],
    today: 'Picnics are welcome. 14 tables in the shade.',
    keywords: 'picnic apple trees lawn',
  },
  {
    id: 'dye',
    name: 'Dyer’s Garden',
    category: 'gardens',
    x: 620,
    y: 706,
    minutes: 13,
    access: 'Paved loop, raised beds at 70 cm.',
    stepFree: true,
    hours: day,
    today: 'Woad and weld are in flower.',
    keywords: 'plants colour wool flowers',
  },
  {
    id: 'farm',
    name: 'Low Meadow Farm',
    category: 'houses',
    x: 424,
    y: 690,
    minutes: 10,
    access: 'Level yard. One step into the parlour.',
    stepFree: false,
    hours: day,
    today: 'The geese walk to the river at 16:30.',
    keywords: 'animals geese goats children',
  },
  {
    id: 'farm-toilets',
    name: 'Toilets at Low Meadow',
    category: 'toilets',
    x: 452,
    y: 730,
    minutes: 10,
    access: 'Two steps, no wheelchair cabin.',
    stepFree: false,
    hours: day,
    today: 'Nearest step-free toilets are at Ferry Gate.',
    keywords: 'WC',
  },
];

// Each roof is a center, a size and a turn in degrees.
const roofs: [x: number, y: number, width: number, height: number, turn: number][] = [
  [92, 398, 74, 108, 0],
  [138, 452, 46, 34, 0],
  [292, 292, 104, 58, -8],
  [424, 256, 92, 66, 6],
  [496, 336, 66, 88, 6],
  [570, 288, 84, 62, 6],
  [356, 428, 110, 64, 0],
  [560, 446, 96, 60, -4],
  [402, 76, 330, 42, -2],
  [186, 72, 88, 66, 8],
  [778, 346, 96, 84, 12],
  [736, 420, 78, 58, 12],
  [682, 464, 44, 36, 12],
  [932, 244, 70, 116, -10],
  [404, 690, 128, 62, 3],
  [470, 738, 46, 34, 3],
];

const trees = [
  [778, 596],
  [838, 586],
  [898, 596],
  [778, 656],
  [908, 656],
  [778, 716],
  [838, 716],
  [898, 716],
  [206, 318],
  [262, 214],
  [640, 262],
  [664, 356],
  [636, 420],
  [250, 742],
  [306, 706],
  [700, 92],
  [760, 70],
  [936, 420],
  [66, 250],
  [70, 560],
  [60, 660],
];

const styles = `
.withy-bend {
  --land: light-dark(#e4e4d2, #20251f);
  --meadow: light-dark(#d3dabb, #29332a);
  --water: light-dark(#a9c9d2, #1d4252);
  --path: light-dark(#fbf8ef, #4a4c46);
  --roof: light-dark(#b98d74, #6d5548);
  --ridge: light-dark(#8f654e, #927463);
  --tree: light-dark(#8fa878, #41593f);
  --ink: light-dark(#33423a, #cbd6cb);
  --river-ink: light-dark(#1f5162, #a8d2e0);

  & text {
    fill: var(--ink);
    stroke: var(--land);
    stroke-width: 0.25em;
    paint-order: stroke;
    text-anchor: middle;
    /* Labels stay legible at every zoom level. */
    font-size: calc(0.8125rem / var(--s2g-zoomable-canvas-scale, 1));
    font-weight: 550;
  }
}
`;

const river =
  'M-40 188C170 128 380 206 590 170C780 138 868 214 860 372C852 526 706 566 520 566' +
  'C330 566 236 588 196 668C172 716 168 770 160 850';

const paths =
  'M-20 418H150C210 418 236 340 292 334C360 330 392 306 424 304C470 304 520 366 600 366' +
  'C660 366 690 396 740 384M356 458V500H560V366M424 304V110M402 110H190M600 366V160L402 110' +
  'M150 418C220 440 280 500 356 500M424 500V640H560C640 640 640 700 700 680C740 668 760 690 838 660' +
  'M740 384L960 330V280M690 490V682';

const summary =
  'Plan of Withy Bend. The village lies inside a bend of the River Withy, with Ferry Gate ' +
  'in the west, the mill in the east and Low Meadow in the south.';

export function WithyBend() {
  return (
    <svg className="withy-bend" viewBox="0 0 1000 800" role="img" aria-label={summary}>
      <style>{styles}</style>
      <rect width="1000" height="800" rx="12" fill="var(--land)" />
      <path
        fill="var(--meadow)"
        d="M740 550H950V760H740ZM250 660H560V780H230ZM560 660H690V760H560Z"
      />
      <clipPath id="withy-bend-edge">
        <rect width="1000" height="800" rx="12" />
      </clipPath>
      <g fill="none" strokeLinecap="round" clipPath="url(#withy-bend-edge)">
        <path stroke="var(--water)" strokeWidth="54" d={river} />
        <path stroke="var(--path)" strokeWidth="11" strokeLinejoin="round" d={paths} />
      </g>
      {roofs.map(([x, y, width, height, turn]) => (
        <g key={`${x} ${y}`} transform={`translate(${x} ${y}) rotate(${turn})`}>
          <rect
            x={-width / 2}
            y={-height / 2}
            width={width}
            height={height}
            fill="var(--roof)"
            stroke="var(--ridge)"
            strokeWidth="2"
          />
          <path
            stroke="var(--ridge)"
            strokeWidth="3"
            d={width > height ? `M${-width / 2} 0H${width / 2}` : `M0 ${-height / 2}V${height / 2}`}
          />
        </g>
      ))}
      <g fill="var(--tree)">
        {trees.map(([x, y]) => (
          <circle key={`${x} ${y}`} cx={x} cy={y} r="17" />
        ))}
      </g>
      <text x="680" y="62">
        North Bank
      </text>
      <text x="474" y="408">
        Village
      </text>
      <text x="560" y="622">
        Low Meadow
      </text>
      <text x="214" y="171" style={{ fill: 'var(--river-ink)', stroke: 'var(--water)' }}>
        River Withy
      </text>
    </svg>
  );
}
