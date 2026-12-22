export type Fibre = {
  name: string;
  feel: string;
  length: number;
  colors: readonly [string, string, string];
  strokes: number;
  thickness: number;
  bend: number;
};

export type Floor = 'boards' | 'flagstones' | 'decking' | 'concrete' | 'cobbles' | 'bench';

export type HeadWidth = { cm: number; price: number; reason?: string };

export type Broom = {
  id: string;
  name: string;
  floor: Floor;
  use: string;
  story: string;
  care: string;
  fibre: Fibre;
  wet: string;
  wood: string;
  rows: number;
  weight: number;
  widths: readonly HeadWidth[];
  handles: boolean;
  unavailableHandles?: Partial<Record<Handle, string>>;
  days: readonly [number, number];
  ready: number;
};

export type Handle = 'none' | '120' | '140' | '155';
export type Choice = { broom: Broom; width: number; handle: Handle };
export type Line = Choice & { id: string; quantity: number };
export type Delivery = 'post' | 'collect';

const horsehair: Fibre = {
  name: 'Horsehair',
  feel: 'Soft',
  length: 6.5,
  colors: ['#2b2422', '#4a3f3a', '#73645b'],
  strokes: 420,
  thickness: 1.3,
  bend: 9,
};

export const brooms: readonly Broom[] = [
  {
    id: 'parlour',
    name: 'Parlour broom',
    floor: 'boards',
    use: 'Dust and pet hair on boards, parquet and tile',
    story:
      'Horsehair bends flat and drags fine dust along instead of flicking it into the air. ' +
      'It leaves no marks on oiled boards.',
    care: 'Comb the fluff out with a fork. Wash in lukewarm soapy water once a year.',
    fibre: horsehair,
    wet: 'Keep dry',
    wood: 'Oiled beech',
    rows: 5,
    weight: 780,
    widths: [
      { cm: 30, price: 3600 },
      { cm: 36, price: 4200 },
      { cm: 50, price: 5600, reason: 'Sold out until horsehair arrives on 12 January.' },
    ],
    handles: true,
    days: [3, 5],
    ready: 6,
  },
  {
    id: 'hall',
    name: 'Boot room broom',
    floor: 'flagstones',
    use: 'Grit and dried mud on flagstones, brick and lino',
    story:
      'Coir from coconut husks has enough spring to lift dried mud out of a joint. ' +
      'Let muddy boots dry first, as wet coir goes limp.',
    care: 'Hang it up between uses. Coir left standing takes a permanent bend.',
    fibre: {
      name: 'Coir',
      feel: 'Medium',
      length: 7,
      colors: ['#8a5528', '#b0763d', '#cf9a5e'],
      strokes: 260,
      thickness: 1.9,
      bend: 7,
    },
    wet: 'Keep dry',
    wood: 'Oiled beech',
    rows: 4,
    weight: 740,
    widths: [
      { cm: 28, price: 2400 },
      { cm: 40, price: 3100 },
    ],
    handles: true,
    days: [3, 5],
    ready: 9,
  },
  {
    id: 'deck',
    name: 'Deck broom',
    floor: 'decking',
    use: 'Wet leaves and green film on decking and slabs',
    story:
      'Arenga is a black palm fibre that stays springy when soaked. ' +
      'It reaches into the grooves of a deck board and shrugs off rain.',
    care: 'Rinse with a hose and hang it head up. It can live outside under a roof.',
    fibre: {
      name: 'Arenga palm',
      feel: 'Firm',
      length: 9,
      colors: ['#191615', '#2f2926', '#55483f'],
      strokes: 210,
      thickness: 2.4,
      bend: 5,
    },
    wet: 'Wet or dry',
    wood: 'Larch',
    rows: 4,
    weight: 960,
    widths: [
      { cm: 40, price: 3400 },
      { cm: 50, price: 4100 },
    ],
    handles: true,
    unavailableHandles: { '120': 'Sold out. The next poles are dry on 19 January.' },
    days: [3, 5],
    ready: 8,
  },
  {
    id: 'yard',
    name: 'Yard broom',
    floor: 'concrete',
    use: 'Gravel and sawdust on concrete and tarmac',
    story:
      'Long bassine fibres carry a full load of gravel in one push. ' +
      'Stiff enough for a garage floor, too coarse for anything polished.',
    care: 'Turn the head around every few weeks so both edges wear down evenly.',
    fibre: {
      name: 'Bassine palm',
      feel: 'Stiff',
      length: 10.5,
      colors: ['#6f3f20', '#94602f', '#bd8a51'],
      strokes: 170,
      thickness: 2.9,
      bend: 3,
    },
    wet: 'Wet or dry',
    wood: 'Larch',
    rows: 4,
    weight: 1080,
    widths: [
      { cm: 40, price: 3300 },
      { cm: 50, price: 3900 },
    ],
    handles: true,
    days: [3, 5],
    ready: 7,
  },
  {
    id: 'stable',
    name: 'Stable broom',
    floor: 'cobbles',
    use: 'Straw, muck and snow on cobbles and rough stone',
    story:
      'Piassava is the stiffest fibre we fill. The 13 cm tips drop between the cobbles ' +
      'and lever out packed straw. We fill each head by hand once you order.',
    care: 'Hose it down after use. Trim the tips by 1 cm when they begin to splay.',
    fibre: {
      name: 'Piassava',
      feel: 'Very stiff',
      length: 13,
      colors: ['#3d1c10', '#642f1a', '#8d4a2b'],
      strokes: 130,
      thickness: 3.8,
      bend: 2,
    },
    wet: 'Wet or dry',
    wood: 'Ash',
    rows: 5,
    weight: 1450,
    widths: [
      { cm: 35, price: 3800 },
      { cm: 45, price: 4600 },
    ],
    handles: true,
    unavailableHandles: { '155': 'Not made. A pole this long flexes under the heavy head.' },
    days: [8, 10],
    ready: 4,
  },
  {
    id: 'bench',
    name: 'Bench brush',
    floor: 'bench',
    use: 'Shavings on workbenches, shelves and stairs',
    story:
      'Pig bristle is fine enough for a drawer runner and firm enough for a pile of shavings. ' +
      'The grip is cut from the same piece of beech as the head.',
    care: 'Knock it out against the bench. Keep it away from glue and finishing oil.',
    fibre: {
      name: 'Pig bristle',
      feel: 'Medium',
      length: 5,
      colors: ['#a99b80', '#d8cbb0', '#f3ead6'],
      strokes: 230,
      thickness: 1.6,
      bend: 5,
    },
    wet: 'Keep dry',
    wood: 'Oiled beech',
    rows: 3,
    weight: 190,
    widths: [
      { cm: 18, price: 1800 },
      { cm: 26, price: 2300 },
    ],
    handles: false,
    days: [3, 5],
    ready: 12,
  },
];

export const handles: readonly { value: Handle; label: string; fits: string }[] = [
  { value: '120', label: '120 cm', fits: 'Under 160 cm tall' },
  { value: '140', label: '140 cm', fits: '160 to 180 cm tall' },
  { value: '155', label: '155 cm', fits: 'Over 180 cm tall' },
  { value: 'none', label: 'Head only', fits: '£9.00 less. Fits any 28 mm pole' },
];

const pounds = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });
export const formatPrice = (pence: number) => pounds.format(pence / 100);

export function standardChoice(broom: Broom): Choice {
  const available = broom.widths.filter(({ reason }) => !reason);
  return { broom, width: available[0].cm, handle: broom.handles ? '140' : 'none' };
}

export function unitPrice({ broom, width, handle }: Choice) {
  const price = broom.widths.find(({ cm }) => cm === width)!.price;
  return broom.handles && handle === 'none' ? price - 900 : price;
}

export function describe({ broom, width, handle }: Choice) {
  if (!broom.handles) return `${width} cm`;
  return `${width} cm head, ${handle === 'none' ? 'no handle' : `${handle} cm handle`}`;
}

export function sameChoice(a: Choice, b: Choice) {
  return a.broom === b.broom && a.width === b.width && a.handle === b.handle;
}

const broomsPerParcel = 6;

export function postage(lines: readonly (Choice & { quantity: number })[]) {
  if (!lines.length) return { label: 'UK delivery', amount: 0 };
  const long = lines
    .filter(({ handle }) => handle !== 'none')
    .reduce((sum, { quantity }) => sum + quantity, 0);
  if (!long) return { label: 'Small parcel, UK', amount: 340 };
  const parcels = Math.ceil(long / broomsPerParcel);
  return {
    label: parcels > 1 ? `${parcels} long parcels, UK` : 'Long parcel, UK',
    amount: parcels * 690,
  };
}

export function arrival(lines: readonly Choice[], delivery: Delivery = 'post') {
  const [first, last] = lines.reduce<readonly [number, number]>(
    (slowest, { broom }) => (broom.days[0] > slowest[0] ? broom.days : slowest),
    [3, 5],
  );
  return delivery === 'post'
    ? `Arrives in ${first} to ${last} working days`
    : `Ready to collect in ${first - 1} working days`;
}
