import type { ProposedChange } from '@slop2gether/react';
import { openingList, placeLabel, type Prop } from './salt-play';
import {
  changeById,
  findScript,
  partsOf,
  type AssistantTurn,
  type ListChange,
  type ScriptStep,
} from './salt-script';

const storageKey = 's2g-gallery-props-list-assistant-v1';

export type PersonTurn = { id: string; parent: string; who: 'you'; text: string };
export type Turn = PersonTurn | AssistantTurn;

type Applied = { before?: Prop; after?: Prop; at: number };
export type ListVersion = {
  id: string;
  label: string;
  list: Prop[];
  applied: Record<string, Applied>;
};

export type Desk = {
  turns: Turn[];
  /** The version of the conversation shown after each turn. */
  chosen: Record<string, string>;
  versions: ListVersion[];
  version: string;
  rejected: string[];
  draft: string;
  next: number;
};

const start = 'start';

function opening(): Desk {
  const turns: Turn[] = [
    { id: 'u0', parent: start, who: 'you', text: 'Can the gramophone go back to Corrigan today?' },
    {
      id: 'a0',
      parent: 'u0',
      who: 'assistant',
      script: 'gramophone',
      part: 4,
      progress: 0,
      approval: 'declined',
      reason: 'Lou wants to try it once more at the dress run.',
    },
    {
      id: 'u1',
      parent: 'a0',
      who: 'you',
      text: 'What does rehearsal report 13 change on the props list?',
    },
    { id: 'a1', parent: 'u1', who: 'assistant', script: 'report', part: 3, progress: 0 },
  ];
  return {
    turns,
    chosen: { [start]: 'u0', u0: 'a0', a0: 'u1', u1: 'a1' },
    versions: [{ id: 'v0', label: 'List before report 13', list: openingList, applied: {} }],
    version: 'v0',
    rejected: [],
    draft: '',
    next: 1,
  };
}

export function currentVersion({ versions, version }: Desk) {
  return versions.find(({ id }) => id === version)!;
}

/** The turns of the chosen course, oldest first. */
export function course({ turns, chosen }: Desk): Turn[] {
  const path: Turn[] = [];
  for (let id = chosen[start]; id; id = chosen[id])
    path.push(turns.find((turn) => turn.id === id)!);
  return path;
}

export const siblings = ({ turns }: Desk, turn: Turn) =>
  turns.filter(({ parent }) => parent === turn.parent);

export function isWorking(turn: Turn) {
  if (turn.who === 'you') return false;
  if (turn.approval === 'running' || turn.retry === 'running') return true;
  if (turn.stopped) return false;
  const part = partsOf(turn)[turn.part];
  return part !== undefined && part.type !== 'question' && part.type !== 'approval';
}

function updateTurn(desk: Desk, id: string, change: Partial<AssistantTurn>): Desk {
  const turns = desk.turns.map((turn) =>
    turn.id === id && turn.who === 'assistant' ? { ...turn, ...change } : turn,
  );
  return { ...desk, turns };
}

export function stop(desk: Desk, by: AssistantTurn['stopped'] = 'person'): Desk {
  return course(desk).reduce((next, turn) => {
    // An approved action has already left. Only reading and writing can stop.
    if (turn.who === 'you' || !isWorking(turn) || turn.approval === 'running') return next;
    if (turn.retry === 'running') return updateTurn(next, turn.id, { retry: undefined });
    return updateTurn(next, turn.id, { stopped: by });
  }, desk);
}

export function ask(desk: Desk, text: string, parent?: string): Desk {
  const calm = stop(desk);
  const you: PersonTurn = {
    id: `u-${desk.next}`,
    parent: parent ?? course(calm).at(-1)?.id ?? start,
    who: 'you',
    text,
  };
  const reply: AssistantTurn = {
    id: `a-${desk.next}`,
    parent: you.id,
    who: 'assistant',
    ...findScript(text, currentVersion(desk).list),
    part: 0,
    progress: 0,
  };
  return {
    ...calm,
    turns: [...calm.turns, you, reply],
    chosen: { ...calm.chosen, [you.parent]: you.id, [you.id]: reply.id },
    next: desk.next + 1,
  };
}

/** Uneven but repeatable portions, the way real answers arrive. */
const portion = (position: number) => 3 + ((position * 7919) % 13);

export function currentStep(turn: AssistantTurn): ScriptStep | undefined {
  const part = partsOf(turn)[turn.part];
  return part?.type === 'steps' ? part.steps[turn.progress] : undefined;
}

/** How long the current piece of work takes. */
export function pause(turn: AssistantTurn) {
  if (turn.approval === 'running') return 1400;
  if (turn.retry === 'running') return 1300;
  return currentStep(turn)?.duration ?? 45;
}

export function advance(desk: Desk, turn: AssistantTurn): Desk {
  if (turn.approval === 'running') {
    return updateTurn(desk, turn.id, { approval: 'done', part: turn.part + 1, progress: 0 });
  }
  if (turn.retry === 'running') return updateTurn(desk, turn.id, { retry: 'done' });
  const part = partsOf(turn)[turn.part];
  const length =
    part.type === 'steps' ? part.steps.length : part.type === 'text' ? part.text.length : 0;
  const progress = turn.progress + (part.type === 'text' ? portion(turn.progress) : 1);
  if (progress < length) return updateTurn(desk, turn.id, { progress });
  return updateTurn(desk, turn.id, { part: turn.part + 1, progress: 0 });
}

export const resume = (desk: Desk, id: string) => updateTurn(desk, id, { stopped: undefined });

export function restart(desk: Desk, turn: AssistantTurn): Desk {
  const parent = desk.turns.find(({ id }) => id === turn.parent) as PersonTurn;
  return updateTurn(desk, turn.id, {
    ...findScript(parent.text, currentVersion(desk).list),
    part: 0,
    progress: 0,
    stopped: undefined,
    answer: undefined,
    approval: undefined,
    edited: undefined,
    reason: undefined,
    retry: undefined,
  });
}

export function setTurn(desk: Desk, turn: AssistantTurn, change: Partial<AssistantTurn>): Desk {
  return updateTurn(desk, turn.id, { ...change, stopped: undefined });
}

/** Move past a question or an approval that the person has settled. */
export function settle(desk: Desk, turn: AssistantTurn, change: Partial<AssistantTurn>): Desk {
  return setTurn(desk, turn, { ...change, part: turn.part + 1, progress: 0 });
}

function same(a?: Prop, b?: Prop) {
  if (!a || !b) return a === b;
  return (Object.keys(a) as (keyof Prop)[]).every((key) => a[key] === b[key]);
}

function replaceProp(list: readonly Prop[], id: string, prop: Prop | undefined, at: number) {
  const index = list.findIndex((item) => item.id === id);
  if (!prop) return list.filter((item) => item.id !== id);
  if (index >= 0) return list.map((item) => (item.id === id ? prop : item));
  return [...list.slice(0, at), prop, ...list.slice(at)];
}

function addVersion(
  desk: Desk,
  label: string,
  values: Pick<ListVersion, 'list' | 'applied'>,
): Desk {
  const current = desk.versions.findIndex(({ id }) => id === desk.version);
  const id = `v${desk.next}`;
  return {
    ...desk,
    versions: [...desk.versions.slice(0, current + 1), { id, label, ...values }],
    version: id,
    next: desk.next + 1,
  };
}

export function editProp(desk: Desk, prop: Prop): Desk {
  const { list, applied } = currentVersion(desk);
  if (
    same(
      list.find(({ id }) => id === prop.id),
      prop,
    )
  )
    return desk;
  const next = replaceProp(list, prop.id, prop, list.length);
  return addVersion(desk, `Edited ${prop.name.toLowerCase()}`, { list: next, applied });
}

function nameChanges(verb: string, ids: string[]) {
  if (ids.length > 1) return `${verb} ${ids.length} changes`;
  return `${verb} change to ${changeById(ids[0]).name.toLowerCase()}`;
}

function accept(desk: Desk, ids: string[]): Desk {
  const { list, applied } = currentVersion(desk);
  let next = list;
  const added: Record<string, Applied> = {};
  for (const id of ids) {
    const change = changeById(id);
    const at = next.findIndex((prop) => prop.id === change.prop);
    const before = next[at];
    const after = change.apply(before);
    added[id] = { before, after, at: at < 0 ? next.length : at };
    next = replaceProp(next, change.prop, after, next.length);
  }
  const label = nameChanges('Accepted', ids);
  const accepted = addVersion(desk, label, { list: next, applied: { ...applied, ...added } });
  return { ...accepted, rejected: desk.rejected.filter((id) => !ids.includes(id)) };
}

function takeBack(desk: Desk, id: string): Desk {
  const { list, applied } = currentVersion(desk);
  const { [id]: change, ...rest } = applied;
  if (!change) return desk;
  const next = replaceProp(list, changeById(id).prop, change.before, change.at);
  return addVersion(desk, nameChanges('Took back', [id]), { list: next, applied: rest });
}

export function decide(desk: Desk, ids: string[], decision: ProposedChange['state']): Desk {
  if (decision === 'accepted') return accept(desk, ids);
  const open = ids.reduce(takeBack, desk);
  const rejected = open.rejected.filter((id) => !ids.includes(id));
  return { ...open, rejected: decision === 'rejected' ? [...rejected, ...ids] : rejected };
}

const countLabel = ({ count }: Prop) => `${count} per show`;
const sceneLabel = ({ scenes }: Prop) => `${/\D/.test(scenes) ? 'Scenes' : 'Scene'} ${scenes}`;

function describe(prop: Prop) {
  return [countLabel(prop), placeLabel(prop.place), sceneLabel(prop), prop.by].join(', ');
}

/** Only the details that differ, so that a change reads as one line. */
function describePair(before: Prop, after: Prop): [string, string] {
  const details: ((prop: Prop) => string)[] = [
    countLabel,
    ({ place }) => placeLabel(place),
    sceneLabel,
    ({ by }) => by,
    ({ note }) => note,
  ];
  const changed = details.filter((detail) => detail(before) !== detail(after));
  if (!changed.length) return [describe(before), describe(after)];
  return [before, after].map((prop) => changed.map((detail) => detail(prop)).join(', ')) as [
    string,
    string,
  ];
}

export type ShownChange = Omit<ProposedChange, 'reason'> & { change: ListChange };

export function shownChange(desk: Desk, id: string): ShownChange {
  const change = changeById(id);
  const { list, applied } = currentVersion(desk);
  const row = list.find((prop) => prop.id === change.prop);
  const taken = applied[id];
  const { before, after } = taken ?? { before: row, after: change.apply(row) };
  const texts = before && after ? describePair(before, after) : undefined;
  const shown: ShownChange = {
    id,
    change,
    label: change.name,
    before: texts?.[0] ?? (before && describe(before)),
    after: texts?.[1] ?? (after && describe(after)),
    state: taken ? 'accepted' : desk.rejected.includes(id) ? 'rejected' : 'pending',
  };
  if (taken && !same(row, taken.after)) {
    return {
      ...shown,
      final: true,
      note: 'This entry was changed again later. Use History to go back.',
    };
  }
  const corrected = course(desk).some((turn) => turn.who === 'assistant' && turn.script === 'bell');
  if (id === 'bell-cut' && !taken && corrected) {
    return {
      ...shown,
      state: 'rejected',
      final: true,
      note: 'Withdrawn. The correction is below.',
    };
  }
  return shown;
}

/** Changes that the shown course offers and that are still undecided. */
export function openChanges(desk: Desk) {
  return course(desk).flatMap((turn) => {
    if (turn.who === 'you') return [];
    return partsOf(turn)
      .slice(0, turn.part)
      .flatMap((part) => (part.type === 'proposal' ? part.changes : []))
      .map((id) => shownChange(desk, id))
      .filter(({ state }) => state === 'pending');
  });
}

export function loadDesk(): Desk {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null') as Desk | null;
    // Only this example writes the key. A reload interrupts an answer that was still arriving.
    if (saved?.turns && saved.versions?.some(({ id }) => id === saved.version))
      return stop(saved, 'reload');
  } catch {
    // Damaged or blocked storage starts with the opening state.
  }
  return opening();
}

export function saveDesk(desk: Desk) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(desk));
  } catch {
    // Without storage the example works until it is closed.
  }
}

export function resetDesk() {
  try {
    localStorage.removeItem(storageKey);
  } catch {
    // The gallery also remounts the example.
  }
  return opening();
}
