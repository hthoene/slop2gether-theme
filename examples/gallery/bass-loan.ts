import { isSignatureEmpty, type SignatureValue } from '@slop2gether/react';

export type Place = { x: number; y: number };
export type Crop = Place & { width: number; height: number };
export type PointId = 'head' | 'strings' | 'bridge' | 'top' | 'back' | 'endpin' | 'bow' | 'case';
export type Point = { id: PointId; name: string; known: string; crop?: Crop };

export const scene = { width: 600, height: 700 };

export const loan = {
  bass: 'Bass No. 7',
  description: 'Three-quarter size with a carved top. The label inside reads “Hollin 1968”.',
  lender: 'Tollgate Low Strings',
  until: '26 March 2027',
  lastCheck: 'Recorded on 4 December 2026, when Jonah Reed brought it back.',
};

export const parties = {
  keeper: { name: 'Edda Varga', role: 'hands over', field: 'Edda Varga hands over the bass' },
  borrower: { name: 'Rowan Pike', role: 'borrows', field: 'Rowan Pike takes the bass' },
} as const;
export type Party = keyof typeof parties;
export const partyIds = ['keeper', 'borrower'] as const;

export const points: readonly Point[] = [
  {
    id: 'head',
    name: 'Scroll and machines',
    known: 'All four strings hold their pitch. The D machine turns stiffly.',
    crop: { x: 90, y: 14, width: 140, height: 110 },
  },
  {
    id: 'strings',
    name: 'Fingerboard and strings',
    known: 'Board planed in May 2026. Four steel strings, none frayed at the nut.',
    crop: { x: 40, y: 84, width: 240, height: 300 },
  },
  {
    id: 'bridge',
    name: 'Bridge',
    known: 'Stands upright with both feet flat. Adjusters wound to the same height.',
    crop: { x: 85, y: 385, width: 150, height: 100 },
  },
  {
    id: 'top',
    name: 'Top and f-holes',
    known: 'Repaired crack below the right f-hole, 9 cm, glued flat.',
    crop: { x: 40, y: 206, width: 240, height: 376 },
  },
  {
    id: 'back',
    name: 'Back and ribs',
    known: 'Varnish worn thin where players lean. 2 cm chip in the lower edge.',
    crop: { x: 320, y: 206, width: 240, height: 376 },
  },
  {
    id: 'endpin',
    name: 'Tailpiece and endpin',
    known: 'Endpin locks at every height. Rubber tip on.',
    crop: { x: 80, y: 450, width: 160, height: 165 },
  },
  {
    id: 'bow',
    name: 'French bow',
    known: 'Rehaired in September 2026. Screw turns freely, hair slackened.',
    crop: { x: 172, y: 622, width: 256, height: 72 },
  },
  {
    id: 'case',
    name: 'Padded case',
    known: 'A loop of cord replaces one zip pull. Rain cover in the front pocket.',
  },
];

export const knownMarks: readonly (Place & { id: string; point: PointId; text: string })[] = [
  { id: 'known-1', point: 'head', x: 187, y: 84, text: 'D machine turns stiffly' },
  { id: 'known-2', point: 'top', x: 212, y: 496, text: 'Repaired crack, 9 cm, glued flat' },
  { id: 'known-3', point: 'back', x: 490, y: 300, text: 'Varnish worn thin where players lean' },
  { id: 'known-4', point: 'back', x: 345, y: 536, text: 'Chip in the lower edge, 2 cm' },
];

export type Difference = Partial<Place> & { note: string; photo?: string };
export type Check = { answer: 'same' | 'different'; difference?: Difference };
export type Checks = Partial<Record<PointId, Check>>;
export type Photo = { src: string; width: number; height: number };
export type Signed = { value: SignatureValue; at: string; agreed: string };
export type View = 'overview' | 'check' | 'sign' | 'record';
export type Handover = {
  view: View;
  open?: PointId;
  checks: Checks;
  photos: Record<string, Photo>;
  signed: Partial<Record<Party, Signed>>;
  finished: boolean;
};

export const newHandover: Handover = {
  view: 'overview',
  checks: {},
  photos: {},
  signed: {},
  finished: false,
};

export function pointById(id: PointId) {
  return points.find((point) => point.id === id)!;
}

export function isDescribed(check?: Check) {
  return Boolean(check?.difference?.note.trim() || check?.difference?.photo);
}

export function openPoints(checks: Checks) {
  return points.filter(({ id }) => !checks[id]);
}

export function differences(checks: Checks) {
  return points.flatMap((point) => {
    const check = checks[point.id];
    return check?.answer === 'different' ? [{ point, ...(check.difference ?? { note: '' }) }] : [];
  });
}

export function isComplete(checks: Checks) {
  return points.every(({ id }) => {
    const check = checks[id];
    return check && (check.answer === 'same' || isDescribed(check));
  });
}

// What both people see when they sign. A kept draft behind “as recorded” is not part of it.
export function agreement(checks: Checks) {
  return JSON.stringify(
    points.map(({ id }) => {
      const check = checks[id];
      if (check?.answer !== 'different') return [id, check?.answer ?? null];
      const { note = '', photo = null, x = null, y = null } = check.difference ?? {};
      return [id, 'different', note.trim(), photo, x, y];
    }),
  );
}

export function changedPoints(agreed: string, checks: Checks) {
  const before: unknown[] = JSON.parse(agreed);
  const now: unknown[] = JSON.parse(agreement(checks));
  return points.filter((_, index) => JSON.stringify(before[index]) !== JSON.stringify(now[index]));
}

export function checksFrom(agreed: string): Checks {
  const checks: Checks = {};
  for (const [id, answer, note, photo, x, y] of JSON.parse(agreed)) {
    if (!answer) continue;
    checks[id as PointId] =
      answer === 'same'
        ? { answer }
        : {
            answer,
            difference: { note, photo: photo ?? undefined, x: x ?? undefined, y: y ?? undefined },
          };
  }
  return checks;
}

export function isSigned(entry?: Signed) {
  return Boolean(entry && !isSignatureEmpty(entry.value));
}

// Signatures only apply to the points they were given for.
export function staleParties({ signed, checks }: Handover) {
  const now = agreement(checks);
  return partyIds.filter((party) => isSigned(signed[party]) && signed[party]!.agreed !== now);
}

export function isFinished(state: Handover) {
  const { finished, signed, checks } = state;
  return (
    finished &&
    isComplete(checks) &&
    partyIds.every((party) => isSigned(signed[party])) &&
    !staleParties(state).length
  );
}

export function formatTime(iso: string) {
  return new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeStyle: 'short' }).format(
    new Date(iso),
  );
}
