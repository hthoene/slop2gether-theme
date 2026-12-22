import type { Broom, Fibre, Floor, Handle } from './shop-brooms';

type Random = () => number;

function randomFrom(seed: number): Random {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

const range = (count: number) => Array.from({ length: count }, (_, index) => index);
const round = (value: number) => Math.round(value * 10) / 10;
const between = (random: Random, low: number, high: number) => round(low + random() * (high - low));
const toSource = (viewBox: string, body: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${body}</svg>`,
  )}`;

// Room scenes use 10 units per centimetre, so every head shares one scale.
const tips = 246;

const walls: Record<Floor, string> = {
  boards:
    '<path fill="#33584f" d="M0-100h600v305H0z"/><path fill="#e9e1d0" d="M0 176h600v29H0z"/>' +
    '<path fill="#c9bfa9" d="M0 182h600v3H0z"/>',
  flagstones:
    '<path fill="#d9a441" d="M0-100h600v305H0z"/><path fill="#a9502f" d="M0 160h600v45H0z"/>' +
    '<path stroke="#7d3820" stroke-width="3" d="M0 160h600M75 160v45m150-45v45m150-45v45m150-45v45"/>',
  decking:
    '<path fill="#b9cfae" d="M0-100h600v305H0z"/>' +
    '<path fill="#5f8156" d="M0 205V96l24-14 24 14v109zm62 0V96l24-14 24 14v109zm62 0V96l24-14 24 ' +
    '14v109zm62 0V96l24-14 24 14v109zm62 0V96l24-14 24 14v109zm62 0V96l24-14 24 14v109zm62 0V96l24-14 ' +
    '24 14v109zm62 0V96l24-14 24 14v109zm62 0V96l24-14 24 14v109zm62 0V96l24-14 24 14v109z"/>' +
    '<path fill="#486a43" d="M0 122h600v14H0z"/>',
  concrete:
    '<path fill="#a24b38" d="M0-100h600v305H0z"/><path stroke="#7f3728" stroke-width="3" fill="none" ' +
    'd="M0-65h600M0-20h600M0 25h600M0 70h600M0 115h600M0 160h600M60-100v35m120-35v35m120-35v35m120' +
    '-35v35m120-35v35M0-65v45m120-45v45m120-45v45m120-45v45m120-45v45M60-20v45m120-45v45m120-45v45m120' +
    '-45v45m120-45v45M0 25v45m120-45v45m120-45v45m120-45v45m120-45v45M60 70v45m120-45v45m120-45v45m120' +
    '-45v45m120-45v45M0 115v45m120-45v45m120-45v45m120-45v45m120-45v45M60 160v45m120-45v45m120-45v45' +
    'm120-45v45m120-45v45"/>',
  cobbles:
    '<path fill="#53708a" d="M0-100h600v305H0z"/><path stroke="#3f5970" stroke-width="4" fill="none" ' +
    'd="M50-100v305m100-305v305m100-305v305m100-305v305m100-305v305m100-305v305"/>' +
    '<path fill="#3f5970" d="M0 130h600v26H0z"/>',
  bench:
    '<path fill="#e6dcc6" d="M0-100h600v305H0z"/><path fill="#bcae90" d="' +
    range(12)
      .flatMap((x) => range(6).map((y) => `M${x * 50 + 22} ${y * 50 - 78}h6v6h-6z`))
      .join('') +
    '"/>',
};

function stones(random: Random, rows: readonly number[], width: number, radius: number) {
  const colors = ['#8c9092', '#7a7f83', '#9da09d', '#6c7277'];
  return rows
    .slice(0, -1)
    .flatMap((top, row) => {
      const size = width * (1 + row * 0.35);
      return range(Math.ceil(600 / size) + 1).map((column) => {
        const x = round((column - (row % 2 ? 0.5 : 0)) * size);
        const color = colors[Math.floor(random() * colors.length)];
        const height = rows[row + 1] - top;
        return (
          `<rect x="${x + 2}" y="${top + 2}" width="${round(size - 4)}" height="${height - 3}" ` +
          `rx="${Math.min(radius, height / 2)}" fill="${color}"/>`
        );
      });
    })
    .join('');
}

const floors: Record<Floor, (random: Random) => string> = {
  boards: () =>
    '<path fill="#c98f52" d="M0 205h600v95H0z"/><path stroke="#99642f" stroke-width="2.5" d="' +
    range(15)
      .map((i) => `M${i * 60 - 120} 205L${round(300 + (i * 60 - 420) * 1.5)} 300`)
      .join('') +
    '"/><path stroke="#dfaa6d" stroke-width="2" d="M96 222l-14 28m150-24l-5 40m190-46l10 32m84-16l20 28"/>',
  flagstones: (random) =>
    '<path fill="#5d574d" d="M0 205h600v95H0z"/>' +
    stones(random, [205, 222, 248, 300], 110, 4).replaceAll('#7a7f83', '#a49a86'),
  decking: () =>
    '<path fill="#4f3b29" d="M0 205h600v95H0z"/><path fill="#a98560" d="M0 207h600v18H0zm0 22h600v26' +
    'H0zm0 31h600v40H0z"/><path stroke="#86643f" stroke-width="2" d="M0 213h600M0 219h600M0 237h600' +
    'M0 246h600M0 270h600M0 281h600"/>',
  concrete: (random) =>
    '<path fill="#aaa9a2" d="M0 205h600v95H0z"/><path stroke="#7f7e78" stroke-width="3" d="M430 205l64 ' +
    '95"/><path fill="#8b8a83" d="' +
    range(90)
      .map(() => `M${between(random, 0, 600)} ${between(random, 208, 282)}h3v2h-3z`)
      .join('') +
    '"/>',
  cobbles: (random) =>
    '<path fill="#33383c" d="M0 205h600v95H0z"/>' +
    stones(random, [205, 220, 240, 266, 300], 38, 11),
  bench: () =>
    '<path fill="#d39e5f" d="M0 205h600v95H0z"/><path fill="#a87238" d="M0 268h600v32H0z"/>' +
    '<path stroke="#b9803f" stroke-width="2" fill="none" d="M0 216q160 8 330 0t270 2M0 232q200-8 380 ' +
    '2t220-3M0 256q140 7 300 0t300 1"/>',
};

const litter: Record<Floor, (random: Random) => string> = {
  boards: (random) =>
    range(9)
      .map(() => {
        const [x, y] = [between(random, 430, 580), between(random, 236, 272)];
        return (
          `<ellipse cx="${x}" cy="${y}" rx="${between(random, 7, 15)}" ry="5" fill="#e4ddd2"/>` +
          `<path fill="none" stroke="#6f675f" d="M${x - 12} ${y}q9-11 14-2t13-3"/>`
        );
      })
      .join(''),
  flagstones: (random) =>
    range(48)
      .map(() => {
        const size = between(random, 2, 6);
        return (
          `<ellipse cx="${between(random, 420, 590)}" cy="${between(random, 232, 274)}" ` +
          `rx="${size}" ry="${round(size * 0.7)}" fill="${random() > 0.4 ? '#53351d' : '#75502e'}"/>`
        );
      })
      .join(''),
  decking: (random) =>
    range(15)
      .map((i) => {
        const color = ['#c5551f', '#e0a024', '#8b3f1c'][i % 3];
        const place = `${between(random, 455, 590)} ${between(random, 232, 272)}`;
        return (
          `<g transform="translate(${place}) rotate(${between(random, 0, 360)})">` +
          `<path fill="${color}" d="M-17 0Q-4-12 17 0 -4 12-17 0"/>` +
          '<path stroke="#5b2a12" d="M-22 0h32"/></g>'
        );
      })
      .join(''),
  concrete: (random) =>
    range(52)
      .map((i) => {
        const place = `M${between(random, 460, 588)} ${between(random, 236, 274)}`;
        const color = ['#dfddd4', '#6a6963', '#e2b878'][i % 3];
        return `<path fill="${color}" d="${place}l6-4 6 3-2 6-8 1z"/>`;
      })
      .join(''),
  cobbles: (random) =>
    '<path fill="none" stroke-width="3" stroke-linecap="round" stroke="#e8c04f" d="' +
    range(44)
      .map(() => {
        const place = `M${between(random, 440, 570)} ${between(random, 232, 274)}`;
        return `${place}l${between(random, -26, 26)} ${between(random, -9, 9)}`;
      })
      .join('') +
    '"/>',
  bench: (random) =>
    range(12)
      .map(() => {
        const place = `M${between(random, 440, 570)} ${between(random, 226, 258)}`;
        return (
          `<path fill="none" stroke="#fff0cd" stroke-width="5" d="${place}q3-15 15-10t4 14-12-1 3-8"/>` +
          `<path fill="none" stroke="#cf9d58" d="${place}q3-15 15-10t4 14-12-1 3-8"/>`
        );
      })
      .join(''),
};

function fibres(random: Random, fibre: Fibre, left: number, width: number) {
  const strokes = Math.round((fibre.strokes * width) / 400);
  const top = tips - fibre.length * 10;
  const paths = ['', '', ''];
  for (const index of range(strokes)) {
    const share = index / (strokes - 1);
    const x = left + 5 + share * (width - 10);
    const lean = (share - 0.5) * (fibre.bend + 5) + (random() - 0.5) * fibre.bend;
    const end = tips - random() * (fibre.bend < 4 ? 7 : 3);
    paths[Math.floor(random() * 3)] +=
      `M${round(x)} ${top}Q${round(x)} ${round(tips - fibre.length * 4)} ${round(x + lean)} ${round(end)}`;
  }
  return (
    `<path fill="${fibre.colors[0]}" d="M${left + 4} ${top}h${width - 8}v${fibre.length * 6}h-${width - 8}z"/>` +
    paths
      .map(
        (path, index) =>
          `<path fill="none" stroke="${fibre.colors[index]}" stroke-width="${fibre.thickness}" d="${path}"/>`,
      )
      .join('')
  );
}

const woods: Record<string, readonly [string, string, string]> = {
  'Oiled beech': ['#d8a469', '#edc48f', '#b47f47'],
  Larch: ['#c67f45', '#e0a267', '#9c5d2c'],
  Ash: ['#dcc49b', '#efdebd', '#b59b6e'],
};

function block(broom: Broom, left: number, width: number, handle: boolean) {
  const [base, light, dark] = woods[broom.wood];
  const bottom = tips - broom.fibre.length * 10;
  const middle = left + width / 2;
  if (!broom.handles) {
    const end = left + width;
    return (
      `<path fill="${base}" d="M${left + 8} ${bottom - 30}H${end}q26-14 60-14h58q18 0 18 15t-18 15` +
      `h-52q-34 0-54 18l-14-4H${left}v-22q0-8 8-8z"/>` +
      `<path fill="${light}" d="M${left + 8} ${bottom - 30}H${end}v7H${left + 1}q1-7 7-7z"/>` +
      `<circle cx="${end + 116}" cy="${bottom - 29}" r="4" fill="${dark}"/>`
    );
  }
  const height = broom.id === 'stable' ? 48 : 38;
  const top = bottom - height;
  const pole =
    `<path fill="${light}" d="M${middle - 13} ${top - 22}L${middle + 25}-110h28L${middle + 15} ${top - 22}z"/>` +
    `<path fill="${dark}" d="M${middle + 8} ${top - 22}L${middle + 46}-110h7L${middle + 15} ${top - 22}z"/>`;
  return (
    (handle ? pole : '') +
    `<path fill="${dark}" d="M${middle - 34} ${top + 2}l10-28h50l10 28z"/>` +
    (handle ? '' : `<ellipse cx="${middle + 1}" cy="${top - 26}" rx="18" ry="5" fill="#33241a"/>`) +
    `<rect x="${left}" y="${top}" width="${width}" height="${height}" rx="9" fill="${base}"/>` +
    `<path fill="${light}" d="M${left + 8} ${top}h${width - 16}q8 0 8 9H${left}q0-9 8-9z"/>` +
    `<path stroke="${dark}" stroke-width="1.5" fill="none" d="M${left + 14} ${top + 20}q${width / 3} 7 ` +
    `${width / 2} 1t${width / 2 - 28} 2"/>`
  );
}

const ruler =
  '<path fill="#f7f3e8" d="M0 286h600v14H0z"/><path fill="#26211f" d="M0 286h100v14H0zm200 0h100v14' +
  'H200zm200 0h100v14H400z"/>';

export function drawHead(broom: Broom, width: number, handle = true, measured = false) {
  const random = randomFrom(broom.name.length * 991 + 17);
  const size = width * 10;
  const left = Math.round((broom.handles ? 268 : 190) - size / 2);
  return toSource(
    measured ? '0 0 600 300' : '0 -100 600 400',
    walls[broom.floor] +
      floors[broom.floor](random) +
      `<ellipse cx="${left + size / 2}" cy="${tips}" rx="${size / 2 + 14}" ry="8" opacity=".3"/>` +
      block(broom, left, size, handle) +
      fibres(random, broom.fibre, left, size) +
      litter[broom.floor](random) +
      (measured ? ruler : ''),
  );
}

export function drawUnderside(broom: Broom) {
  const random = randomFrom(broom.rows * 577);
  const [base, light, dark] = woods[broom.wood];
  const step = 330 / broom.rows;
  const radius = step * (broom.fibre.bend > 6 ? 0.42 : 0.36);
  const tufts = range(broom.rows).flatMap((row) =>
    range(Math.ceil(620 / step)).map((column) => {
      const x = 74 + (column + (row % 2) / 2) * step;
      const y = 35 + (row + 0.5) * step;
      const ends = ['', ''];
      for (const index of range(46)) {
        const angle = random() * Math.PI * 2;
        const distance = Math.sqrt(random()) * radius;
        ends[index % 2] +=
          `M${round(x + Math.cos(angle) * distance)} ${round(y + Math.sin(angle) * distance)}h0`;
      }
      return (
        `<circle cx="${round(x)}" cy="${round(y)}" r="${round(radius + 4)}" fill="${dark}"/>` +
        `<circle cx="${round(x)}" cy="${round(y)}" r="${round(radius)}" fill="${broom.fibre.colors[0]}"/>` +
        ends
          .map((path, index) => {
            const color = broom.fibre.colors[index + 1];
            const width = round(2.2 + broom.fibre.thickness * 2);
            return `<path stroke="${color}" stroke-width="${width}" stroke-linecap="round" d="${path}"/>`;
          })
          .join('')
      );
    }),
  );
  return toSource(
    '0 0 600 400',
    `<path fill="#ddd3c0" d="M0 0h600v400H0z"/><rect x="18" y="18" width="640" height="364" rx="26" fill="${dark}"/>` +
      `<rect x="22" y="18" width="640" height="356" rx="24" fill="${base}"/>` +
      `<path fill="none" stroke="${light}" stroke-width="3" d="M40 34q280-12 560 0"/>${tufts.join('')}`,
  );
}

const people = [
  {
    handle: '120',
    height: 152,
    coat: '#c7533a',
    legs: '#2d3b4f',
    hair: '#d8a14b',
    skin: '#e9b995',
  },
  {
    handle: '140',
    height: 170,
    coat: '#3c7467',
    legs: '#4a3a30',
    hair: '#2a201c',
    skin: '#9a6242',
  },
  {
    handle: '155',
    height: 190,
    coat: '#d19a34',
    legs: '#33445a',
    hair: '#7a3b20',
    skin: '#f0c7a6',
  },
] as const;

function drawPerson(person: (typeof people)[number], center: number, active: boolean) {
  const { height } = person;
  const paint = (color: string) => (active ? color : '#b9b1a0');
  const ground = 208;
  const top = ground - height;
  const chin = ground - height * 0.87;
  const hips = ground - height * 0.5;
  const shoulders = chin + 7;
  const grip = shoulders + height * 0.21;
  const pole = center + 31;
  const length = Number(person.handle);
  const start = ground - 13 - length;
  return (
    `<path fill="${paint(person.legs)}" d="M${center - 14} ${hips - 4}h28l-2 ${height * 0.5}h-10l-2-` +
    `${height * 0.38}-2 ${height * 0.38}h-10z"/>` +
    `<path fill="${active ? '#231e1c' : '#968e7e'}" d="M${center - 13} ${ground - 6}h12v6h-17q0-5 5-6zm15 ` +
    `0h11q6 1 6 6h-17z"/>` +
    `<path fill="${paint(person.skin)}" d="M${center - 4} ${chin - 5}h8v14h-8z"/>` +
    `<path fill="${paint(person.coat)}" d="M${center - 10} ${shoulders}h20q9 0 9 10l-2 ${height * 0.36}` +
    `h-34l-2-${height * 0.36}q0-10 9-10z"/>` +
    `<ellipse cx="${center}" cy="${(top + chin) / 2 + 1}" rx="8.5" ry="${(chin - top) / 2}" ` +
    `fill="${paint(person.skin)}"/>` +
    `<path fill="${paint(person.hair)}" d="M${center - 10} ${top + 13}q-1-15 10-15t10 15q-6-6-10-6t-10 6z"/>` +
    `<path fill="${active ? '#e0a267' : '#cfc7b5'}" d="M${pole - 1.4} ${start}h2.8v${length}h-2.8z"/>` +
    `<path fill="${active ? '#9c5d2c' : '#a89f8d'}" d="M${pole - 4} ${ground - 14}h8v4h-8z"/>` +
    `<path fill="${active ? '#2f2926' : '#968e7e'}" d="M${pole - 4} ${ground - 10}h8l2 10h-12z"/>` +
    `<path fill="none" stroke="${paint(person.coat)}" stroke-width="8" stroke-linecap="round" ` +
    `stroke-linejoin="round" d="M${center + 13} ${shoulders + 7}l5 ${height * 0.16} ${pole - center - 21} ` +
    `${grip - shoulders - 7 - height * 0.16}"/>` +
    `<circle cx="${pole}" cy="${grip}" r="4.6" fill="${paint(person.skin)}"/>` +
    `<path stroke="${active ? '#a51e2c' : '#968e7e'}" stroke-width="1.2" stroke-dasharray="4 3" ` +
    `d="M${center - 24} ${start}h64"/>`
  );
}

export function drawHandles(selected?: Handle) {
  return toSource(
    '0 0 330 220',
    '<path fill="#e9e1d0" d="M0 0h330v208H0z"/><path fill="#cbbfa7" d="M0 208h330v12H0z"/>' +
      people
        .map((person, index) =>
          drawPerson(person, 48 + index * 110, !selected || selected === person.handle),
        )
        .join(''),
  );
}
