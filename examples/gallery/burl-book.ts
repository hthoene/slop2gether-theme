import { createDrawing, type Drawing } from '@slop2gether/react';
import { handleEnds, knives, marketRack } from './burl-art-bench';
import { pearTree, shoreCrook } from './burl-art-finds';
import { fourBowls, ladle, sideViews } from './burl-art-spoons';

export const rulings = ['plain', 'dots', 'lines', 'squares'] as const;
export const tints = {
  white: { label: 'White', color: '#ffffff' },
  cream: { label: 'Cream', color: '#faf6ea' },
  kraft: { label: 'Kraft', color: '#d9c3a0' },
} as const;

export type Paper = { tint: keyof typeof tints; ruling: (typeof rulings)[number] };
/** `source` is a file of the example or a key in the photo storage. */
export type PagePhoto = { source: string; own?: boolean; opacity: number };
export type Page = {
  id: string;
  name: string;
  /** ISO day. */
  day: string;
  paper: Paper;
  photo?: PagePhoto;
  drawing: Drawing;
};
export type PageFormat = 'upright' | 'across';

const cream: Paper = { tint: 'cream', ruling: 'plain' };

/** The sample pages in reading order. Their strokes are only drawn when a page is first shown. */
const samples: Record<string, Omit<Page, 'id' | 'drawing'> & { draw: () => Drawing }> = {
  crook: {
    name: 'Crook on the shore',
    day: '2027-02-06',
    paper: cream,
    photo: { source: 'burl/shore.jpg', opacity: 1 },
    draw: shoreCrook,
  },
  ladle: { name: "Odile's ladle", day: '2027-02-09', paper: cream, draw: ladle },
  pear: { name: "The Henleys' pear", day: '2027-02-13', paper: cream, draw: pearTree },
  bowls: { name: 'Four bowls', day: '2027-02-20', paper: cream, draw: fourBowls },
  cranks: {
    name: 'How much crank?',
    day: '2027-02-21',
    paper: { tint: 'white', ruling: 'squares' },
    draw: sideViews,
  },
  ends: { name: 'Handle ends', day: '2027-03-04', paper: cream, draw: handleEnds },
  knives: { name: 'What I cut with', day: '2027-03-11', paper: cream, draw: knives },
  rack: {
    name: 'Market rack',
    day: '2027-03-28',
    paper: { tint: 'white', ruling: 'dots' },
    draw: marketRack,
  },
};

export const sampleIds = Object.keys(samples);

export function samplePage(id: string): Page | undefined {
  if (!Object.hasOwn(samples, id)) return;
  const { draw, ...page } = samples[id];
  return { id, ...page, drawing: draw() };
}

const formats = { upright: { width: 900, height: 1200 }, across: { width: 1200, height: 900 } };

export function newPage(
  name: string,
  paper: Paper,
  format: PageFormat | { width: number; height: number },
  photo?: PagePhoto,
): Page {
  const { width, height } = typeof format === 'string' ? formats[format] : format;
  const now = new Date();
  const day = new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
  const id = `page-${now.getTime().toString(36)}`;
  return { id, name, day, paper, photo, drawing: createDrawing({ width, height }) };
}

/** Keeps the shape of a photo and gives its longer side the same length as other pages. */
export function photoFormat({ width, height }: { width: number; height: number }) {
  const scale = 1200 / Math.max(width, height);
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

export const strokeCount = ({ layers }: Drawing) =>
  layers.reduce((sum, { strokes }) => sum + strokes.length, 0);

const dayFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long' });
export const formatDay = (day: string) => dayFormat.format(new Date(`${day}T12:00:00`));
