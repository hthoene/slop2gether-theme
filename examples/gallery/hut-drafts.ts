import type { Attachment } from './hut-files';
import { clock, me, type Message, type Thread } from './hut-mail';

export type DraftMode = 'new' | 'reply' | 'forward';
export type Draft = {
  id: string;
  mode: DraftMode;
  thread?: string;
  to: string[];
  toQuery: string;
  cc: string[];
  ccQuery: string;
  ccOpen: boolean;
  subject: string;
  html: string;
  files: Attachment[];
  at: number;
  closed: boolean;
  /** The content it started with. A draft without changes is dropped when it closes. */
  initial: string;
};

let created = 0;
export const nextId = (prefix: string) => `${prefix}-${++created}`;

const content = ({ to, toQuery, cc, ccQuery, subject, html, files }: Omit<Draft, 'initial'>) =>
  JSON.stringify([to, toQuery.trim(), cc, ccQuery.trim(), subject.trim(), html, files.length]);

export const untouched = (draft: Draft) => content(draft) === draft.initial;

function start(values: Partial<Draft> & Pick<Draft, 'mode'>): Draft {
  const draft = {
    id: nextId('draft'),
    to: [],
    toQuery: '',
    cc: [],
    ccQuery: '',
    ccOpen: false,
    subject: '',
    html: '',
    files: [],
    at: clock(),
    closed: false,
    ...values,
  };
  return { ...draft, initial: content(draft) };
}

const emails = (message: Message) => [
  ...new Set(
    [message.from, ...message.to, ...(message.cc ?? [])]
      .map(({ email }) => email)
      .filter((email) => email !== me.email),
  ),
];

/** The latest message from somebody else, or your own when nobody has answered yet. */
export const answered = ({ messages }: Thread) =>
  [...messages].reverse().find(({ from }) => from !== me) ?? messages.at(-1)!;

export const everyone = (thread: Thread) => emails(answered(thread));

export function startDraft(mode: DraftMode, thread?: Thread, all?: boolean) {
  if (!thread || mode === 'new') return start({ mode: 'new' });
  if (mode === 'forward') {
    const { from, html, files } = thread.messages.at(-1)!;
    const intro = `<p>${from.name} wrote:</p>`;
    // Leave an empty line for your own words above the quotation.
    return start({
      mode,
      thread: thread.id,
      html: `<p></p>${intro}<blockquote>${html}</blockquote>`,
      files,
    });
  }
  const people = everyone(thread);
  return start({
    mode,
    thread: thread.id,
    to: people.slice(0, 1),
    cc: all ? people.slice(1) : [],
    ccOpen: Boolean(all && people.length > 1),
  });
}

export function sampleDrafts(threads: Thread[]): Draft[] {
  const guest = threads.find(({ subject }) => subject.startsWith('Arriving'))!;
  return [
    {
      ...startDraft('reply', guest),
      html:
        '<p>Hello Clara,</p><p>the kitchen closes at eight, so I will keep two bowls of soup warm ' +
        'for you. The door stays open until</p>',
      at: new Date(2026, 5, 8, 21, 12).getTime(),
      closed: true,
    },
  ];
}
