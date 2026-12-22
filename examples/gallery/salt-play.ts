import type { AnswerSource } from '@slop2gether/react';

export type Place = 'left' | 'right' | 'stage';
export type Prop = {
  id: string;
  name: string;
  count: number;
  place: Place;
  scenes: string;
  by: string;
  note: string;
};

export const places: { id: Place; label: string }[] = [
  { id: 'left', label: 'Stage left table' },
  { id: 'right', label: 'Stage right table' },
  { id: 'stage', label: 'On stage at the start' },
];

export const placeLabel = (place: Place) => places.find(({ id }) => id === place)!.label;

function prop(
  id: string,
  name: string,
  [count, place, scenes, by]: [number, Place, string, string],
  note: string,
): Prop {
  return { id, name, count, place, scenes, by, note };
}

export const openingList: Prop[] = [
  prop('lantern', 'Storm lantern', [1, 'left', '4, 5', 'Tomas'], 'Switch faces the handle.'),
  prop('bell', 'Brass bell', [1, 'left', '2, 6', 'Mrs Vell'], 'Clapper wrapped until the cue.'),
  prop('letter', 'Letter from Orrin', [1, 'left', '3', 'Ada'], 'Folded twice, not sealed.'),
  prop('ledger', 'Harbour ledger', [1, 'left', '1, 6', 'Harbour master'], 'Ribbon at 9 March.'),
  prop('herring', 'Basket of herring', [1, 'right', '2', 'Tomas'], 'Twelve fish. Count them back.'),
  prop('mugs', 'Tin mugs', [4, 'right', '3', 'Mrs Vell'], 'One has a dent. That is Ada’s.'),
  prop('rope', 'Rope', [1, 'right', '5', 'Tomas'], 'Eight metres, coiled clockwise.'),
  prop('telescope', 'Telescope', [1, 'right', '7', 'Ada'], 'Closed, cap on.'),
  prop('clock', 'Salt clock', [1, 'stage', '1 to 7', 'Nobody'], 'Set to ten past four, stopped.'),
  prop(
    'chairs',
    'Kitchen chairs',
    [3, 'stage', '1, 3, 6', 'Everyone'],
    'Third one behind the door.',
  ),
  prop('gramophone', 'Gramophone', [1, 'stage', '1', 'Ada'], 'On hire until Friday.'),
];

export type Paper = {
  id: string;
  title: string;
  from: string;
  lines: { id: string; place: string; text: string }[];
};

export const papers: Paper[] = [
  {
    id: 'r13',
    title: 'Rehearsal report 13',
    from: 'Monday, run of the whole play. Written by Imke, assistant stage manager',
    lines: [
      {
        id: 'r13-lantern',
        place: 'Props, note 1',
        text: 'Tomas now comes on from stage right in scene 4. Please preset the lantern there.',
      },
      {
        id: 'r13-letter',
        place: 'Props, note 2',
        text: 'The letter tore at the fold again. Two per night from now on, one of them as a spare.',
      },
      {
        id: 'r13-towel',
        place: 'Props, note 3',
        text: 'Ada comes off soaked after scene 5. She needs a towel at the stage right table.',
      },
      {
        id: 'r13-bell',
        place: 'Props, note 4',
        text: 'The bell is cut from scene 2. It stays in scene 6.',
      },
      {
        id: 'r13-glass',
        place: 'Props, note 5',
        text: 'The lantern glass has a crack. It holds for now, but we should have a spare.',
      },
      { id: 'r13-mugs', place: 'Props, note 6', text: 'Tin mugs are fine as they are.' },
    ],
  },
  {
    id: 'r12',
    title: 'Rehearsal report 12',
    from: 'Saturday, scenes 1 to 4. Written by Imke, assistant stage manager',
    lines: [
      {
        id: 'r12-gramophone',
        place: 'Props, note 1',
        text: 'We ran scene 1 without the gramophone.',
      },
      {
        id: 'r12-umbrella',
        place: 'Props, note 2',
        text: 'Umbrella is out. Tomas gets wet instead, which is funnier.',
      },
    ],
  },
  {
    id: 'r11',
    title: 'Rehearsal report 11',
    from: 'Friday, scenes 4 to 7. Written by Imke, assistant stage manager',
    lines: [
      {
        id: 'r11-lantern',
        place: 'Props, note 1',
        text: 'The lantern switched itself on inside the basket. Check the switch last.',
      },
      {
        id: 'r11-rope',
        place: 'Props, note 2',
        text: 'Rope was coiled the wrong way and caught on the rail. Clockwise, please.',
      },
    ],
  },
  {
    id: 'hire',
    title: 'Hire sheet, Corrigan Hire',
    from: 'Agreement for The Salt Clock',
    lines: [
      {
        id: 'hire-gramophone',
        place: 'Item 1',
        text: 'Gramophone, £40 for the week. Early return ends the hire. No refund.',
      },
      {
        id: 'hire-lantern',
        place: 'Item 2',
        text: 'Storm lantern, £18 for the week. Please return it with an intact glass.',
      },
      {
        id: 'hire-glass',
        place: 'Extras',
        text: 'Spare lantern glass, clear or amber, £6.50 each. Orders by 17:00 arrive the next day.',
      },
    ],
  },
];

export const sources: AnswerSource[] = papers.flatMap(({ title, lines }) =>
  lines.map(({ id, place, text }) => ({ id, title, place, quote: text })),
);

export const sourceById = (id: string) => sources.find((source) => source.id === id)!;
