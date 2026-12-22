export type Section = { id: string; title: string; parts?: { id: string; title: string }[] };

export type Chapter = {
  id: string;
  number: number;
  short: string;
  title: string;
  summary: string;
  sections: Section[];
};

export const chapters: Chapter[] = [
  {
    id: 'sash-free',
    number: 1,
    short: 'Stuck sash',
    title: 'Free a stuck sash',
    summary: 'Paint, swollen timber and a crowded staff bead, in the order worth checking.',
    sections: [
      { id: 'sash-free-paint', title: 'Cut the paint line' },
      { id: 'sash-free-runs', title: 'Rub down the runs' },
      { id: 'sash-free-rattle', title: 'Reset the staff bead' },
    ],
  },
  {
    id: 'sash-cord',
    number: 2,
    short: 'Broken cord',
    title: 'Replace a broken cord',
    summary: 'Take the window apart from the room side, cut new cord and hang the sash again.',
    sections: [
      { id: 'sash-cord-ready', title: 'Before you lift anything' },
      {
        id: 'sash-cord-apart',
        title: 'Take the window apart',
        parts: [
          { id: 'sash-cord-lower', title: 'Staff beads and lower sash' },
          { id: 'sash-cord-upper', title: 'Parting beads and upper sash' },
        ],
      },
      { id: 'sash-cord-pocket', title: 'Open the pocket' },
      { id: 'sash-cord-cut', title: 'Mark and cut the cord' },
      {
        id: 'sash-cord-hang',
        title: 'Hang the sash',
        parts: [
          { id: 'sash-cord-nail', title: 'Nail the cord low' },
          { id: 'sash-cord-test', title: 'Run it before you close up' },
        ],
      },
      { id: 'sash-cord-close', title: 'Put the beads back' },
    ],
  },
  {
    id: 'sash-weights',
    number: 3,
    short: 'Weights & cord sizes',
    title: 'Weights and cord sizes',
    summary: 'Tables for a sash you can put on the scales, or one you have to estimate.',
    sections: [
      { id: 'sash-weights-balance', title: 'Weights for each sash' },
      {
        id: 'sash-weights-glass',
        title: 'Estimate from the glass',
        parts: [{ id: 'sash-weights-worked', title: 'A worked example' }],
      },
      { id: 'sash-weights-fit', title: 'Will the weight fit the box?' },
      { id: 'sash-weights-cord', title: 'Cord by sash weight' },
    ],
  },
  {
    id: 'sash-history',
    number: 4,
    short: 'How it came about',
    title: 'How the window came to look like this',
    summary: 'Why the box disappeared into the wall, the bars went and the horns arrived.',
    sections: [
      { id: 'sash-history-box', title: 'The box moves into the wall' },
      { id: 'sash-history-glass', title: 'Fewer bars, heavier glass' },
      { id: 'sash-history-horns', title: 'Horns hold the corners' },
      { id: 'sash-history-reading', title: 'Read your own window' },
    ],
  },
];

export const titles = new Map(
  chapters.flatMap(({ id, title, sections }) => [
    [id, title] as const,
    ...sections.flatMap((section) =>
      [section, ...(section.parts ?? [])].map((part) => [part.id, part.title] as const),
    ),
  ]),
);

export function chapterFor(hash: string) {
  const id = hash.slice(1);
  return chapters.find((chapter) => id === chapter.id || id.startsWith(chapter.id + '-'));
}

// Half the sash on each side. A quarter kilo keeps the upper sash up and the lower sash down.
export const balance = [8, 10, 12, 15, 18, 22, 26, 30].map((sash) => {
  const upper = sash / 2 + 0.25;
  const area = Math.PI * 0.0225 ** 2;
  const length = (density: number) => Math.round((upper / density / area) * 100) * 10;
  return { sash, upper, lower: sash / 2 - 0.25, iron: length(7200), lead: length(11340) };
});
