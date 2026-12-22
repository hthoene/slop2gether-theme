import type { ConflictChoices } from '@slop2gether/react';
import { samplePicture } from './wall-pictures';

export const me = 'Isla Renner';

export const walls = [
  { id: 'long', name: 'Long Wall', length: 640, start: 'the lower gate' },
  { id: 'fold', name: 'Sheepfold Wall', length: 310, start: 'the fold' },
  { id: 'beck', name: 'Beck Wall', length: 480, start: 'the footbridge' },
] as const;
export type WallId = (typeof walls)[number]['id'];

export const states = ['Open', 'Propped', 'Rebuilt'] as const;

export type Gap = {
  wall: WallId;
  metres: number;
  width: number;
  state: (typeof states)[number];
  note: string;
  /** A data URL, or `inSharedBook` once the copy on the phone has been removed. */
  picture?: string;
};
export const inSharedBook = 'in-shared-book';

/** What the shared book holds. A deleted gap keeps its last revision number. */
export type Version = { gap: Gap | null; rev: number; by: string; at: number; reason?: string };
export type Server = Readonly<Record<string, Version>>;

export type Entry = {
  id: string;
  /** Null while a deletion waits to be sent. */
  gap: Gap | null;
  /** The version this phone last received. */
  base?: Version;
  change?: { order: number; at: number; maybeReceived?: boolean };
  error?: string;
  conflict?: { theirs: Version; choices: ConflictChoices };
  combined?: { by: string; at: number; fields: string[] };
};

export type Decision = {
  id: string;
  entry: Entry;
  result: Gap | null;
  at: number;
};

export type Book = {
  entries: readonly Entry[];
  decisions: readonly Decision[];
  order: number;
  lastSync: number;
};

export const wallOf = (gap: Gap) => walls.find(({ id }) => id === gap.wall)!;
export const placeOf = (gap: Gap) => `${wallOf(gap).name}, ${gap.metres} m`;
export const widthOf = (gap: Gap) => `${gap.width.toFixed(1)} m`;
/** Names an entry even after its gap was deleted. */
export function titleOf({ gap, base, conflict }: Entry) {
  const named = gap ?? base?.gap ?? conflict?.theirs.gap;
  return named ? placeOf(named) : 'Deleted gap';
}

const clock = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' });
const dayAndClock = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});
export function timeOf(at: number) {
  const today = new Date(at).toDateString() === new Date().toDateString();
  return (today ? clock : dayAndClock).format(at);
}

function gap(
  wall: WallId,
  metres: number,
  width: number,
  state: Gap['state'],
  note: string,
  picture?: number,
): Gap {
  return {
    wall,
    metres,
    width,
    state,
    note,
    picture: picture ? samplePicture(picture) : undefined,
  };
}

const received: [string, Gap, by: string, minutesAgo: number][] = [
  ['l84', gap('long', 84, 1.2, 'Rebuilt', 'Stile step reset and pinned.'), 'Marn Oakes', 9000],
  [
    'l212',
    gap('long', 212, 2, 'Open', 'Down to the footings on the uphill side.', 3),
    'Marn Oakes',
    4400,
  ],
  ['l431', gap('long', 431, 1.6, 'Open', 'Cope stones off, sheep getting over.'), me, 4300],
  ['f64', gap('fold', 64, 2.8, 'Open', 'Ash root has pushed both faces out.'), 'Tove Birk', 2900],
  ['f158', gap('fold', 158, 0.9, 'Propped', 'Hurdle tied across.', 8), 'Tove Birk', 2890],
  ['b36', gap('beck', 36, 3.5, 'Open', 'Flood took the batter below the ford.', 5), me, 1600],
  ['b300', gap('beck', 300, 1.4, 'Propped', 'Pallet and two stakes.'), 'Marn Oakes', 1500],
];

/** A morning without a signal: five changes wait here while two others kept working. */
export function sampleDay(now = Date.now()): { book: Book; server: Server } {
  const ago = (minutes: number) => now - minutes * 60_000;
  const old = Object.fromEntries(
    received.map(([id, content, by, minutes]) => [
      id,
      { gap: content, rev: 1, by, at: ago(minutes) },
    ]),
  ) as Record<string, Version>;
  const edit = (id: string, changes: Partial<Gap>) => ({ ...old[id].gap!, ...changes });

  const changed: Record<string, Gap> = {
    l212: edit('l212', {
      width: 2.6,
      note: 'Down to the footings on both sides. Needs two people for the throughs.',
    }),
    f64: edit('f64', { width: 3.1, picture: samplePicture(11) }),
    l431: edit('l431', { width: 1.8, note: 'Cope stones off, now slumping downhill.' }),
    b300: edit('b300', { state: 'Rebuilt', note: 'Rebuilt with the stone on site.' }),
  };
  const minutes: Record<string, number> = { l212: 52, f64: 41, l431: 29, b300: 12 };
  const entries: Entry[] = Object.entries(old).map(([id, base]) => {
    const content = changed[id];
    if (!content) return { id, gap: base.gap, base };
    const order = Object.keys(changed).indexOf(id) + 2;
    return { id, gap: content, base, change: { order, at: ago(minutes[id]) } };
  });
  entries.push({
    id: 'b118',
    gap: gap('beck', 118, 1.1, 'Open', 'Fresh fall. Stone lies clean on the path.'),
    change: { order: 1, at: ago(67) },
  });

  const server: Record<string, Version> = {
    ...old,
    l212: {
      gap: edit('l212', {
        width: 3.4,
        state: 'Propped',
        note: 'Down to the footings on both sides. Hurdle tied across for now.',
      }),
      rev: 2,
      by: 'Marn Oakes',
      at: ago(35),
    },
    l431: {
      gap: null,
      rev: 2,
      by: 'Tove Birk',
      at: ago(24),
      reason: 'Same gap as the one at 428 m.',
    },
    l428: {
      gap: gap('long', 428, 1.7, 'Open', 'Cope stones off. Measured from the lower gate.'),
      rev: 1,
      by: 'Tove Birk',
      at: ago(25),
    },
  };
  return { book: { entries, decisions: [], order: 5, lastSync: ago(95) }, server };
}
