import { ConvoyDrawing } from './tally-convoy-art';
import { letterStories } from './tally-letters';
import { sportStories } from './tally-sport';
import { CornStreet } from './tally-street';
import { townStories } from './tally-town';
import { dead, planted } from './tally-tree-data';
import { TreesStory } from './tally-trees';
import type { Story } from './tally-types';
import { valleyStories } from './tally-valley';

const trees: Story = {
  id: 'trees',
  desk: 'town',
  title: `We counted all ${planted} new street trees. ${dead} are dead`,
  summary:
    'Marrowby pays for ninety days of water. After that a young tree is on its own, unless ' +
    'someone on the street has a watering can. Our count shows how much that decides.',
  writer: 'dilys',
  date: '2027-06-08',
  picture: () => <CornStreet />,
  corrections: [
    {
      date: '2027-06-08',
      time: '11.30',
      part: 'number',
      text:
        `We first reported 182 dead trees. It is ${dead}. Five honey locusts on Mill Rise had ` +
        `no leaves in May because the species is late. A reader who planted them wrote in, we ` +
        `went back this morning, and they are green. The headline, the text and both charts now ` +
        `show the right number.`,
    },
  ],
  Body: TreesStory,
  related: ['hose', 'river', 'convoy'],
};

const convoy: Story = {
  id: 'convoy',
  desk: 'town',
  title: '214 tonnes cross Marrowby at walking pace',
  summary:
    'A transformer is moving from the railway yard to Crake Hill today, on a trailer longer ' +
    'than the front of the Exchange. We are walking beside it.',
  writer: 'owen',
  date: '2027-06-08',
  picture: () => <ConvoyDrawing close />,
  Body: () => null,
  related: ['bus', 'clock', 'trees'],
};

/** By importance within each day, the newest day first. */
export const stories: Story[] = [
  trees,
  convoy,
  ...valleyStories,
  ...sportStories,
  ...townStories,
  ...letterStories,
].sort((a, b) => b.date.localeCompare(a.date) || Number(!!a.short) - Number(!!b.short));

export const storyById = new Map(stories.map((story) => [story.id, story]));

type Edition = {
  date: string;
  lead: string;
  second: string[];
  more: string[];
  brief: string[];
};

/** The editor's decision for each day. The front page follows it, whatever pictures there are. */
export const editions: Edition[] = [
  {
    date: '2027-06-08',
    lead: 'trees',
    second: ['convoy', 'river'],
    more: ['cricket', 'clock'],
    brief: ['library', 'goalkeeper', 'bus'],
  },
  {
    date: '2027-06-07',
    lead: 'parking',
    second: ['kitchen', 'shearing'],
    more: [],
    brief: ['parrot', 'marathon', 'tuba'],
  },
];

const longDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'full', timeZone: 'UTC' });
const shortDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });

export const fullDate = (date: string) => longDate.format(new Date(date)).replace(',', '');
export const dayOf = (date: string) => shortDate.format(new Date(date));
