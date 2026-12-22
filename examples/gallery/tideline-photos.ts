import { originalCrop, type PhotoCropValue } from '@slop2gether/react';
import { neutralTone, type Tone } from './tideline-tone';

export type Edit = { tone: Tone; crop: PhotoCropValue };
export const neutralEdit: Edit = { tone: neutralTone, crop: originalCrop };

export type Photo = {
  id: string;
  scene: string;
  name: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  time: string;
  details: string;
  credit?: string;
};

export type Mark = { flag?: 'pick' | 'reject'; stars: number };
export const unmarked: Mark = { stars: 0 };

export const deviceScene = 'device';

// Capture times, exposure data and credits belong to the NASA originals. See media.json.
const series = [
  {
    id: 'dawn',
    title: 'First light, channel marker',
    frames: [
      {
        frame: 2101,
        height: 853,
        time: '07:38:02',
        exposure: '1/1000 s, f/8, ISO 800, 500 mm',
        credit: 'Ben Smegelsky / NASA',
        alt: 'Brown pelican on a wooden piling under an orange sky',
      },
      {
        frame: 2114,
        height: 853,
        time: '07:44:14',
        exposure: '1/1250 s, f/8, ISO 800, 500 mm',
        credit: 'Ben Smegelsky / NASA',
        alt: 'Pelican preening on a piling against burning clouds',
      },
    ],
  },
  {
    id: 'dock',
    title: 'Fog on the boat dock',
    frames: [
      {
        frame: 2107,
        height: 853,
        time: '07:42:21',
        exposure: '1/500 s, f/5.6, ISO 800, 500 mm',
        credit: 'Ben Smegelsky / NASA',
        alt: 'Pelican on a dock wall seen through a white railing',
      },
      {
        frame: 2110,
        height: 853,
        time: '07:43:19',
        exposure: '1/500 s, f/5.6, ISO 800, 500 mm',
        credit: 'Ben Smegelsky / NASA',
        alt: 'Pelican stretching a wing on the dock wall',
      },
      {
        frame: 2116,
        height: 853,
        time: '07:43:32',
        exposure: '1/500 s, f/5.6, ISO 800, 500 mm',
        credit: 'Ben Smegelsky / NASA',
        alt: 'Three pelicans on the dock wall and a tire below',
      },
    ],
  },
  {
    id: 'surf',
    title: 'Sandpipers in the wash',
    frames: [
      {
        frame: 2138,
        height: 853,
        time: '09:30:22',
        exposure: '1/2500 s, f/11, ISO 800, 500 mm',
        credit: 'Ben Smegelsky / NASA',
        alt: 'Four sandpipers running from a wave on wet sand',
      },
      {
        frame: 2146,
        height: 853,
        time: '09:31:05',
        exposure: '1/2500 s, f/13, ISO 800, 500 mm',
        credit: 'Ben Smegelsky / NASA',
        alt: 'Three sandpipers and their reflections at the foam line',
      },
      {
        frame: 2158,
        height: 853,
        time: '09:32:16',
        exposure: '1/2000 s, f/11, ISO 800, 500 mm',
        credit: 'Ben Smegelsky / NASA',
        alt: 'Three willets feeding as the wave draws back',
      },
    ],
  },
  {
    id: 'pelican',
    title: 'Pelicans overhead',
    frames: [
      {
        frame: 2162,
        height: 778,
        time: '09:57:53',
        exposure: '1/1000 s, f/8, ISO 800, 500 mm',
        credit: 'Ben Smegelsky / NASA',
        alt: 'Pelican with raised wings in profile on pale blue',
      },
      {
        frame: 2168,
        height: 824,
        time: '09:58:03',
        exposure: '1/2000 s, f/11, ISO 800, 500 mm',
        credit: 'Ben Smegelsky / NASA',
        alt: 'Pelican gliding with lowered wings in front of cloud',
      },
      {
        frame: 2169,
        height: 859,
        time: '09:58:05',
        exposure: '1/1250 s, f/9, ISO 800, 500 mm',
        credit: 'Ben Smegelsky / NASA',
        alt: 'Small pelican with raised wings flying left',
      },
    ],
  },
  {
    id: 'heron',
    title: 'Great blue heron, take-off',
    frames: [
      {
        frame: 2172,
        height: 840,
        time: '09:58:24',
        exposure: '1/2000 s, f/10, ISO 800, 500 mm',
        credit: 'Ben Smegelsky / NASA',
        alt: 'Heron flying away with wings down, mirrored in the water',
      },
      {
        frame: 2173,
        height: 865,
        time: '09:58:24',
        exposure: '1/2000 s, f/11, ISO 800, 500 mm',
        credit: 'Ben Smegelsky / NASA',
        alt: 'Heron flying away with wings raised in a wide V',
      },
    ],
  },
  {
    id: 'osprey',
    title: 'Osprey, dead mangrove',
    frames: [
      {
        frame: 2205,
        height: 646,
        time: '10:37:56',
        exposure: '1/3200 s, f/14, ISO 2500, 500 mm',
        credit: 'Glenn Benson / NASA',
        alt: 'Osprey on a bare branch looking at the camera',
      },
      {
        frame: 2206,
        height: 840,
        time: '10:38:16',
        exposure: '1/3200 s, f/14, ISO 2500, 500 mm',
        credit: 'Glenn Benson / NASA',
        alt: 'Osprey on a bare branch with its head turned right',
      },
      {
        frame: 2207,
        height: 782,
        time: '10:39:10',
        exposure: '1/3200 s, f/14, ISO 2500, 500 mm',
        credit: 'Glenn Benson / NASA',
        alt: 'Osprey in flight seen from below',
      },
      {
        frame: 2208,
        height: 829,
        time: '10:39:18',
        exposure: '1/3200 s, f/14, ISO 2500, 500 mm',
        credit: 'Glenn Benson / NASA',
        alt: 'Osprey on a treetop above mangroves',
      },
    ],
  },
  {
    id: 'egret',
    title: 'Snowy egret, tidal creek',
    frames: [
      {
        frame: 2210,
        height: 853,
        time: '11:24:52',
        exposure: '1/5000 s, f/14, ISO 2500, 1000 mm',
        credit: 'Glenn Benson / NASA',
        alt: 'Egret with a tiny shrimp at the tip of its bill',
      },
      {
        frame: 2212,
        height: 748,
        time: '11:27:13',
        exposure: '1/2500 s, f/25, ISO 2500, 1000 mm',
        credit: 'Glenn Benson / NASA',
        alt: 'Egret shaking water from its bill',
      },
      {
        frame: 2213,
        height: 853,
        time: '11:31:00',
        exposure: '1/1600 s, f/20, ISO 2500, 1000 mm',
        credit: 'Glenn Benson / NASA',
        alt: 'Egret with neck stretched and prey at the bill tip',
      },
      {
        frame: 2214,
        height: 853,
        time: '11:31:31',
        exposure: '1/2000 s, f/22, ISO 2500, 1000 mm',
        credit: 'Glenn Benson / NASA',
        alt: 'Egret holding a small fish across its bill',
      },
      {
        frame: 2216,
        height: 853,
        time: '11:34:07',
        exposure: '1/2000 s, f/20, ISO 2500, 1000 mm',
        credit: 'Glenn Benson / NASA',
        alt: 'Egret facing right with a fish against gray water',
      },
    ],
  },
  {
    id: 'fishing',
    title: 'Green heron, sluice gate',
    frames: [
      {
        frame: 2304,
        height: 853,
        time: '12:39:16',
        exposure: '1/640 s, f/6.3, ISO 640, 500 mm',
        credit: 'Bill White / NASA',
        alt: 'Green heron waiting on a mangrove branch',
      },
      {
        frame: 2306,
        height: 853,
        time: '12:43:35',
        exposure: '1/1600 s, f/4, ISO 640, 500 mm',
        credit: 'Bill White / NASA',
        alt: 'Green heron diving head first below the leaves',
      },
    ],
  },
];

export const sceneTitles: Record<string, string> = {
  ...Object.fromEntries(series.map(({ id, title }) => [id, title])),
  [deviceScene]: 'From this device',
};

export const sampleSeries: Photo[] = series.flatMap(({ id, frames }) =>
  frames.map(({ frame, exposure, ...photo }, index) => ({
    ...photo,
    id: `${id}-${index + 1}`,
    scene: id,
    name: `TL_${frame}.jpg`,
    src: `tideline/${id}-${index + 1}.jpg`,
    width: 1280,
    details: exposure,
  })),
);

export const sampleMarks: Record<string, Mark> = {
  'dawn-2': { flag: 'pick', stars: 5 },
  'dock-1': { flag: 'reject', stars: 0 },
  'dock-3': { flag: 'pick', stars: 3 },
  'surf-1': { flag: 'reject', stars: 0 },
  'surf-3': { flag: 'pick', stars: 4 },
  'pelican-1': { flag: 'pick', stars: 4 },
  'pelican-3': { flag: 'reject', stars: 0 },
  'heron-2': { flag: 'pick', stars: 5 },
};

export const sampleEdits: Record<string, Edit> = {
  'dawn-2': {
    tone: { ...neutralTone, exposure: 0.3, shadows: 25, temperature: 12 },
    crop: originalCrop,
  },
};
