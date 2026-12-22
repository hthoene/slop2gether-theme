import type { ApprovalField, ApprovalState, QuestionAnswer } from '@slop2gether/react';
import { openingList, places, type Prop } from './salt-play';

export type ScriptId = 'gramophone' | 'report' | 'bell' | 'glass' | 'setting' | 'unknown';

/** One turn of the assistant. Everything it shows follows from this record. */
export type AssistantTurn = {
  id: string;
  parent: string;
  who: 'assistant';
  script: ScriptId;
  /** Text that depends on the list at the time of the request. */
  written?: string;
  part: number;
  progress: number;
  /** By the person, or because the page was reloaded. */
  stopped?: 'person' | 'reload';
  answer?: QuestionAnswer;
  approval?: ApprovalState;
  edited?: string;
  reason?: string;
  retry?: 'running' | 'done';
};

export type ScriptStep = {
  id: string;
  label: string;
  duration: number;
  input?: string;
  result?: string;
  failure?: string;
};

export type Part =
  | { type: 'steps'; steps: ScriptStep[] }
  | { type: 'text'; text: string }
  | { type: 'question' }
  | { type: 'approval' }
  | { type: 'proposal'; label: string; changes: string[] };

export type ListChange = {
  id: string;
  prop: string;
  name: string;
  source?: string;
  reason: string;
  apply: (current?: Prop) => Prop | undefined;
};

const original = (id: string) => openingList.find((prop) => prop.id === id)!;

function patch(id: string, values: Partial<Prop>) {
  return (current?: Prop): Prop => ({ ...original(id), ...current, ...values });
}

export const listChanges: ListChange[] = [
  {
    id: 'lantern-side',
    prop: 'lantern',
    name: 'Storm lantern',
    source: 'r13-lantern',
    reason: 'Tomas comes on from stage right in scene 4',
    apply: patch('lantern', { place: 'right' }),
  },
  {
    id: 'letter-two',
    prop: 'letter',
    name: 'Letter from Orrin',
    source: 'r13-letter',
    reason: 'One for the scene and one spare',
    apply: patch('letter', { count: 2 }),
  },
  {
    id: 'towel-new',
    prop: 'towel',
    name: 'Towel',
    source: 'r13-towel',
    reason: 'Ada comes off soaked',
    apply: () => ({
      id: 'towel',
      name: 'Towel',
      count: 1,
      place: 'right',
      scenes: '5',
      by: 'Ada',
      note: 'Dark, folded beside the rope.',
    }),
  },
  {
    id: 'bell-cut',
    prop: 'bell',
    name: 'Brass bell',
    source: 'r13-bell',
    reason: 'The bell is cut',
    apply: () => undefined,
  },
  {
    id: 'bell-scene',
    prop: 'bell',
    name: 'Brass bell',
    source: 'r13-bell',
    reason: 'Cut from scene 2, stays in scene 6',
    apply: patch('bell', { scenes: '6' }),
  },
  {
    id: 'lantern-spare',
    prop: 'lantern',
    name: 'Storm lantern',
    source: 'r13-glass',
    reason: 'So that whoever sets the table knows about the crack and the spare',
    apply: patch('lantern', { note: 'Switch faces the handle. Glass is cracked, spare on order.' }),
  },
];

export const changeById = (id: string) => listChanges.find((change) => change.id === id)!;

export const order = {
  title: 'Order a lantern glass from Corrigan Hire',
  to: 'Corrigan Hire, orders desk',
  message: (glass: string) =>
    `Hello,\nplease send us one ${glass} glass for the storm lantern we have on hire. ` +
    'Deliver it to the stage door of the Quayhouse.\nHalyard Players',
};

export function orderedGlass({ answer }: AssistantTurn) {
  if (answer?.text) return answer.text.toLowerCase().replace(/\s*glass\s*$/, '');
  return answer?.choices[0] ?? 'clear';
}

export function approvalFields(turn: AssistantTurn): ApprovalField[] {
  if (turn.script === 'gramophone') {
    return [
      { id: 'to', label: 'To', value: 'Corrigan Hire, returns', fixed: true },
      {
        id: 'message',
        label: 'Message',
        value: turn.edited ?? 'Please collect the gramophone from the stage door today.',
        multiline: true,
      },
    ];
  }
  const message = turn.edited ?? order.message(orderedGlass(turn));
  return [
    { id: 'to', label: 'To', value: order.to, fixed: true },
    { id: 'message', label: 'Message', value: message, multiline: true },
  ];
}

const readReport: ScriptStep = {
  id: 'report',
  label: 'Read rehearsal report 13',
  duration: 900,
  input: 'Rehearsal report 13, section Props',
  result: 'Six notes. Five of them concern the props list.',
};

const readHire: ScriptStep = {
  id: 'hire',
  label: 'Read the hire sheet',
  duration: 800,
  input: 'Hire sheet, Corrigan Hire',
  result: 'Gramophone, storm lantern and the price of a spare glass.',
};

const reportAnswer = `Report 13 touches four props. I prepared a change for each. Nothing is on the list yet.

- The storm lantern [moves to the stage right table](source:r13-lantern), because Tomas comes on from there.
- The letter [tore again](source:r13-letter). From now on it needs two per night.
- Ada needs [a towel after scene 5](source:r13-towel). A dark one [stands out less from the stalls](source:).
- The brass bell [is cut](source:r13-bell), so it can come off the list.

The lantern glass [has a crack](source:r13-glass). I could not check whether Corrigan has a spare in stock.`;

function report(turn: AssistantTurn): Part[] {
  const steps: ScriptStep[] = [
    readReport,
    {
      id: 'compare',
      label: 'Compare it with the props list',
      duration: 700,
      input: 'The list with its 11 entries',
      result: 'Matches for lantern, letter and bell. No towel so far.',
    },
    {
      id: 'stock',
      label: 'Ask Corrigan Hire about a spare glass',
      duration: 1500,
      input: 'Stock request for “storm lantern, glass”',
      result: turn.retry === 'done' ? 'Clear: 3 in stock. Amber: 1 in stock.' : undefined,
      failure: turn.retry === 'done' ? undefined : 'The shop did not reply within 10 seconds.',
    },
  ];
  const parts: Part[] = [
    { type: 'steps', steps },
    { type: 'text', text: reportAnswer },
    {
      type: 'proposal',
      label: 'Changes to the props list',
      changes: ['lantern-side', 'letter-two', 'towel-new', 'bell-cut'],
    },
  ];
  if (turn.retry === 'done') {
    const text =
      'Corrigan has replied now. Both kinds of glass are in stock, three clear and one amber.';
    parts.push({ type: 'text', text });
  }
  return parts;
}

function gramophone(turn: AssistantTurn): Part[] {
  const parts: Part[] = [
    {
      type: 'steps',
      steps: [
        {
          ...readReport,
          id: 'r12',
          label: 'Read rehearsal report 12',
          input: 'Rehearsal report 12, section Props',
          result: 'Two notes, one about the gramophone.',
        },
        readHire,
      ],
    },
    {
      type: 'text',
      text:
        'It looks that way. Rehearsal 12 [ran scene 1 without it](source:r12-gramophone). ' +
        'Sending it back early [ends the hire without a refund](source:hire-gramophone).',
    },
    { type: 'approval' },
  ];
  if (turn.approval === 'declined') {
    parts.push({
      type: 'text',
      text: 'Then it stays. I sent nothing, and the hire runs on until Friday.',
    });
  }
  if (turn.approval === 'done') {
    parts.push({
      type: 'text',
      text: 'The return is booked. The gramophone stays on the props list until you take it off.',
    });
  }
  return parts;
}

function bell(turn: AssistantTurn): Part[] {
  return [
    {
      type: 'steps',
      steps: [
        {
          ...readReport,
          label: 'Read note 4 in report 13 again',
          input: 'Rehearsal report 13, props, note 4',
          result: '“The bell is cut from scene 2. It stays in scene 6.”',
        },
      ],
    },
    { type: 'text', text: turn.written ?? '' },
    { type: 'proposal', label: 'Corrected change', changes: ['bell-scene'] },
  ];
}

function glass(turn: AssistantTurn): Part[] {
  const parts: Part[] = [
    { type: 'steps', steps: [readHire] },
    {
      type: 'text',
      text:
        'Corrigan offers the glass [in clear and in amber for £6.50](source:hire-glass). ' +
        'None of the reports says which one is on the lantern.',
    },
    { type: 'question' },
  ];
  if (!turn.answer) return parts;
  parts.push(
    { type: 'text', text: 'Thank you. This is the order. It goes out only if you approve it.' },
    { type: 'approval' },
  );
  if (turn.approval === 'done') {
    parts.push(
      {
        type: 'text',
        text:
          'The order is out. You can read it under **Papers**. ' +
          'A note on the list would help whoever sets the table.',
      },
      { type: 'proposal', label: 'Note for the props list', changes: ['lantern-spare'] },
    );
  }
  if (turn.approval === 'declined') {
    parts.push({
      type: 'text',
      text: 'I sent nothing. The crack [still needs watching](source:r13-glass), so check the glass before the run.',
    });
  }
  return parts;
}

const scripts: Record<ScriptId, (turn: AssistantTurn) => Part[]> = {
  gramophone,
  report,
  bell,
  glass,
  setting: ({ written = '' }) => [
    {
      type: 'steps',
      steps: [
        {
          id: 'list',
          label: 'Read the current props list',
          duration: 700,
          input: 'Stage right table',
          result: 'The entries as they are now, with your accepted changes.',
        },
      ],
    },
    { type: 'text', text: written },
  ],
  unknown: () => [
    {
      type: 'text',
      text:
        'I have no answer to that. This example follows a script, and your message is not part of it. ' +
        'I looked nothing up and changed nothing.\n\n**What it can do** below lists what I have answers for.',
    },
  ],
};

export const partsOf = (turn: AssistantTurn) => scripts[turn.script](turn);

function settingList(list: readonly Prop[]) {
  const right = list.filter(({ place }) => place === 'right');
  const rows = right.map(
    ({ name, count, scenes, by }) => `| ${count} | ${name} | ${scenes} | ${by} |`,
  );
  const has = (id: string) => right.some((prop) => prop.id === id);
  const checks = [
    'Count the herring now, so that the count after scene 2 means something.',
    'Coil the rope [clockwise](source:r11-rope), or it catches on the rail.',
    ...(has('towel') ? ['Fold the towel [where Ada comes off](source:r13-towel).'] : []),
    ...(has('lantern') ? ['Check the lantern switch [last of all](source:r11-lantern).'] : []),
  ];
  const missing = has('lantern')
    ? ''
    : '\n\nThe lantern is missing here because the list still has it on the ' +
      `${places[0].label.toLowerCase()}. [Report 13 moves it](source:r13-lantern).`;
  return (
    `This is the ${places[1].label.toLowerCase()} as the list has it now.\n\n` +
    `| No. | Prop | Scenes | Used by |\n| ---: | --- | --- | --- |\n${rows.join('\n')}\n\n` +
    `Go through it in this order:\n\n${checks.map((text, index) => `${index + 1}. ${text}`).join('\n')}` +
    missing
  );
}

function bellAnswer(list: readonly Prop[]) {
  const onList = list.find(({ id }) => id === 'bell');
  const next = onList
    ? 'It is still on the list, so only the scenes need to change.'
    : 'It is off the list because of my mistake. The change below puts it back.';
  return (
    'You are right. I read only the first half of the note. The bell is ' +
    `[cut from scene 2 and stays in scene 6](source:r13-bell).\n\n${next}`
  );
}

/** Match whole requests, not single words, so that nothing gets a false answer. */
const requests: [ScriptId, RegExp][] = [
  ['bell', /\bbell\b.*(\bstays?\b|\bkeep\b|\bstill\b|scene (6|six))|\bkeep\b.*\bbell\b/i],
  ['glass', /\b(order|buy|get|need)\b.*\bglass\b/i],
  ['setting', /\bsetting list\b.*\bright\b|\bset(ting)?\b.*\bstage right\b/i],
  ['report', /\breport (13|thirteen)\b/i],
  ['gramophone', /\bgramophone\b.*\b(back|return)|\breturn\b.*\bgramophone\b/i],
];

export const knownRequests: [ScriptId, string][] = [
  ['bell', 'The bell stays in scene 6.'],
  ['glass', 'Order a spare glass for the lantern.'],
  ['setting', 'Write a setting list for stage right.'],
];

export function findScript(text: string, list: readonly Prop[]) {
  const script = requests.find(([, pattern]) => pattern.test(text))?.[0] ?? 'unknown';
  const written =
    script === 'setting' ? settingList(list) : script === 'bell' ? bellAnswer(list) : undefined;
  return { script, written };
}
