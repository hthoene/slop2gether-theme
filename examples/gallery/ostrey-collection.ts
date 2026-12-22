import { bound } from './ostrey-bound';
import { patched } from './ostrey-patched';
import { renewed } from './ostrey-renewed';
import { riveted } from './ostrey-riveted';
import { sewn } from './ostrey-sewn';
import { spliced } from './ostrey-spliced';

export const ways = {
  sewn: {
    label: 'Sewn',
    text: 'Thread goes back where thread used to be. The hole stays the same shape and the cloth goes on moving.',
  },
  riveted: {
    label: 'Riveted',
    text: 'Metal holds the two sides of a crack together. Nothing sticks. It is all pull.',
  },
  spliced: {
    label: 'Spliced',
    text: 'The broken length is cut away on a slant and new wood let in. The longer the slant, the stronger the joint.',
  },
  bound: {
    label: 'Bound',
    text: 'Wire, cord or tape, wound tight. Quick to do, and often still there decades later.',
  },
  patched: {
    label: 'Patched',
    text: 'A piece of something else laid over the hole. Most of these patches had another life first.',
  },
  renewed: {
    label: 'Given a new part',
    text: 'The part was gone, so somebody looked round the kitchen for the next best thing.',
  },
};

export const materials = {
  wood: 'Wood',
  metal: 'Metal',
  cloth: 'Cloth',
  leather: 'Leather, paper, rubber',
  clay: 'Clay and glass',
};

export const menders = {
  trade: 'Someone in the trade',
  neighbour: 'A neighbour',
  family: 'Its owner or family',
};

export const places = {
  hame: {
    name: 'Hame',
    text: 'The harbour village, with the pier, the shop, the smithy and the school.',
    at: [206, 158, 'right'],
  },
  'nether-wick': {
    name: 'Nether Wick',
    text: 'Eleven houses and a net shed facing north.',
    at: [160, 36, 'above'],
  },
  'kettle-ness': {
    name: 'Kettle Ness',
    text: 'The headland with the lighthouse and its 96 steps.',
    at: [48, 72, 'right'],
  },
  'cold-yard': {
    name: 'Cold Yard',
    text: 'The highest farm. Snowed in most winters until March.',
    at: [112, 104, 'right'],
  },
  sallow: {
    name: 'Sallow',
    text: 'The big farm in the middle of the island, on the only good hay.',
    at: [96, 156, 'right'],
  },
  strand: {
    name: 'The Strand',
    text: 'The beach below Hame, with Walter and Kit Lisk’s boatyard.',
    at: [226, 112, 'right'],
  },
  'little-ostrey': {
    name: 'Little Ostrey',
    text: 'A chapel and some sheep, cut off for five hours of every tide.',
    at: [262, 196, 'below'],
  },
} as const;

/** Listed by surname. The text says who they were, the objects say the rest. */
export const people = {
  'anders-josef': ['Anders', 'Josef', 'Travelling tinker. Came every June from 1886 to 1914.'],
  'corrie-edith': ['Corrie', 'Edith', 'Smith at Hame from 1931 to 1968, after her father Tam.'],
  'corrie-tam': ['Corrie', 'Tam', 'Smith at Hame from 1884 to 1931.'],
  'fell-oona': ['Fell', 'Oona', 'Schoolteacher from 1922 to 1961.'],
  'fenn-ike': ['Fenn', 'Ike', 'Farmed at Cold Yard. Martha’s son.'],
  'fenn-martha': ['Fenn', 'Martha', 'Farmed at Cold Yard.'],
  'fenn-ollie': ['Fenn', 'Ollie', 'Shepherd at Cold Yard. Ike’s nephew.'],
  'garrow-ruth': ['Garrow', 'Ruth', 'Knitter at Nether Wick.'],
  'garrow-sam': ['Garrow', 'Sam', 'Fished from the Patience. Married to Ruth.'],
  'garrow-wren': ['Garrow', 'Wren', 'Fished from Nether Wick. Granddaughter of Ruth and Sam.'],
  'hume-brodie': ['Hume', 'Brodie', 'Looked after the pier from 1946 to 1979.'],
  'hume-dory': ['Hume', 'Dory', 'Tove’s daughter. Rode in all weathers.'],
  'hume-magnus': ['Hume', 'Magnus', 'Rowed the Little Ostrey ferry until 1932.'],
  'hume-tove': ['Hume', 'Tove', 'Magnus’s granddaughter and the doll’s owner.'],
  'lisk-kit': ['Lisk', 'Kit', 'Boatbuilder at the Strand from 1938 to 1975, after his father.'],
  'lisk-walter': ['Lisk', 'Walter', 'Boatbuilder at the Strand from 1899 to 1938.'],
  'marrow-bess': ['Marrow', 'Bess', 'Kept the shop at Hame from 1910 to 1952.'],
  'marrow-jonah': ['Marrow', 'Jonah', 'Baker. Married to Bess.'],
  'marrow-nell': ['Marrow', 'Nell', 'Kept the shop after her mother Bess.'],
  'orme-lena': ['Orme', 'Lena', 'Silas’s daughter. Kept the chapel standing.'],
  'orme-silas': ['Orme', 'Silas', 'Minister from 1893 to 1925. A poor judge of tides.'],
  'quill-amos': ['Quill', 'Amos', 'Island doctor from 1928 to 1959.'],
  'rusk-ina': ['Rusk', 'Ina', 'Netmaker at Nether Wick.'],
  'sand-marit': ['Sand', 'Marit', 'Lived at the lighthouse. Married to Peter.'],
  'sand-peter': ['Sand', 'Peter', 'Lighthouse keeper from 1905 to 1934.'],
  'tallow-agnes': ['Tallow', 'Agnes', 'Farmed at Sallow.'],
  'tallow-hob': ['Tallow', 'Hob', 'Farmed at Sallow after his mother Agnes.'],
  'varr-nils': ['Varr', 'Nils', 'Played the fiddle at every wedding until 1949.'],
  'varr-pia': ['Varr', 'Pia', 'Plays the accordion. Nils’s granddaughter.'],
  'voe-constance': ['Voe', 'Constance', 'Rowed the post to the north side. Elias’s daughter.'],
  'voe-elias': ['Voe', 'Elias', 'Captain of the Constance.'],
} as const;

export type Way = keyof typeof ways;
export type Material = keyof typeof materials;
export type Mender = keyof typeof menders;
export type Place = keyof typeof places;
export type Person = keyof typeof people;

export type MendedObject = {
  id: string;
  name: string;
  /** What was done, readable without the story. */
  line: string;
  how: Way;
  of: Material;
  by: Mender;
  broke: number;
  mended: number;
  place: Place;
  mender: Person;
  others: readonly Person[];
  size: string;
  given: string;
  story: readonly string[];
  /** Each related object says why it is worth going there. */
  related: readonly (readonly [id: string, why: string])[];
};

export const objects = [...sewn, ...riveted, ...spliced, ...bound, ...patched, ...renewed];
export const objectById = new Map(objects.map((object) => [object.id, object]));

export const keys = <Key extends string>(record: Record<Key, unknown>) =>
  Object.keys(record) as Key[];

export function fullName(person: Person) {
  const [surname, first] = people[person];
  return `${first} ${surname}`;
}

export type Selection = { q: string; how?: Way; of?: Material; by?: Mender };
export type Facet = 'how' | 'of' | 'by';

export const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
export const words = (query: string) => searchText(query).match(/\S+/g) ?? [];

const searchText = (...parts: (string | number)[]) =>
  ` ${plain(parts.join(' '))}`.replace(/’/g, "'").replace(/[^\p{L}\p{N}']+/gu, ' ');
/** A term matches the beginning of a word, so “tea” finds a teapot and not a steamer. */
const has = (text: string, term: string) => text.includes(` ${term}`);

const searchable = new Map(
  objects.map((object) => {
    const names = [object.mender, ...object.others].map(fullName);
    const { name, line, story, given, mended } = object;
    const terms = [ways[object.how].label, materials[object.of], places[object.place].name];
    return [object.id, searchText(name, line, ...story, given, ...names, ...terms, mended)];
  }),
);

export function find({ q, how, of, by }: Selection) {
  const terms = words(q);
  return objects.filter(
    (object) =>
      (!how || object.how === how) &&
      (!of || object.of === of) &&
      (!by || object.by === by) &&
      terms.every((term) => has(searchable.get(object.id)!, term)),
  );
}

/** The sentence that explains a match when the name and the line below it do not. */
export function excerpt(object: MendedObject, query: string) {
  const missing = words(query).filter((term) => !has(searchText(object.name, object.line), term));
  if (!missing.length) return;
  const sentences = [...object.story, object.given].flatMap(
    (text) => text.match(/[^.?!]+[.?!]+[”’]?(?:\s|$)/g) ?? [text],
  );
  const count = (text: string) => missing.filter((term) => has(searchText(text), term)).length;
  const best = sentences.reduce((a, b) => (count(b) > count(a) ? b : a));
  if (count(best)) return best.trim();
  const names = [object.mender, ...object.others].map(fullName);
  const person = names.find((name) => missing.some((term) => has(searchText(name), term)));
  return person ? `With ${person}` : `${places[object.place].name}, ${object.mended}`;
}
