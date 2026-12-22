import { richTextToText } from '@slop2gether/react';
import { createHighlightMatcher } from '@slop2gether/theme/components/highlight.mjs';
import type { Draft } from './hut-drafts';
import { contacts, folderName, me, type Person, type Thread } from './hut-mail';

export type Sort = 'newest' | 'oldest' | 'sender' | 'unread';
export type View = { folder: string; query: string; filters: string[]; sort: Sort };
export type Row = {
  id: string;
  kind: 'thread' | 'draft';
  names: string;
  count: number;
  at: number;
  subject: string;
  text: string;
  files: string[];
  unread: boolean;
  draft: boolean;
  folder: string;
};

const texts = new Map<string, string>();

export function plain(html: string) {
  let text = texts.get(html);
  if (text === undefined) texts.set(html, (text = richTextToText(html).replaceAll('\n', ' ')));
  return text;
}

export const words = (query: string) => query.match(/\S+/g) ?? [];
export const searching = ({ query, filters }: View) => Boolean(query.trim() || filters.length);

const short = ({ name, email }: Person) => (email === me.email ? 'me' : name);
const nameOf = (email: string) =>
  contacts.find((contact) => contact.email === email.toLowerCase())?.name ?? email;

export function filterLabel(id: string) {
  const [kind, value] = id.split(':');
  if (kind === 'from') return 'From ' + nameOf(value);
  if (kind === 'in') return 'In ' + folderName(value);
  return kind === 'files' ? 'Has attachment' : 'Unread';
}

/** Start the preview shortly before the first match, so that it stays in view. */
function excerpt(text: string, terms: string[]) {
  if (!terms.length) return text;
  const parts = createHighlightMatcher(terms, { ignoreAccents: true }).split(text);
  if (!parts.some(({ match }) => match)) return text;
  const before = parts[0].match ? 0 : parts[0].text.length;
  if (before < 24) return text;
  return '… ' + text.slice(text.indexOf(' ', before - 20) + 1);
}

function threadRow(thread: Thread, drafts: Draft[], view: View): Row {
  const sent = view.folder === 'sent' && !searching(view);
  const mine = thread.messages.filter(({ from }) => from === me);
  const last = (sent ? mine : thread.messages).at(-1)!;
  const people = [...new Map(thread.messages.map(({ from }) => [from.email, from])).values()];
  const names = people.map(short);
  const outgoing = sent || (names.length === 1 && names[0] === 'me');
  const listed = outgoing ? 'To ' + last.to.map(short).join(', ') : names.join(', ');
  const terms = words(view.query);
  const { test } = createHighlightMatcher(terms, { ignoreAccents: true });
  // With a search, quote the message that contains the match.
  const quoted =
    terms.length && !test(plain(last.html))
      ? ([...thread.messages].reverse().find(({ html }) => test(plain(html))) ?? last)
      : last;
  return {
    id: thread.id,
    kind: 'thread',
    names: listed,
    count: thread.messages.length,
    at: last.at,
    subject: thread.subject,
    text: excerpt(plain(quoted.html), terms),
    files: thread.messages.flatMap(({ files }) => files.map(({ name }) => name)),
    unread: thread.unread,
    draft: drafts.some((draft) => draft.thread === thread.id),
    folder: thread.folder,
  };
}

function draftRow(draft: Draft, threads: Thread[], view: View): Row {
  const thread = threads.find(({ id }) => id === draft.thread);
  const to = [...draft.to, ...draft.cc].map(nameOf);
  if (draft.toQuery.trim()) to.push(draft.toQuery.trim());
  return {
    id: draft.id,
    kind: 'draft',
    names: to.length ? 'To ' + to.join(', ') : 'No recipient yet',
    count: 1,
    at: draft.at,
    subject: thread?.subject ?? (draft.subject.trim() || 'No subject'),
    text: excerpt(plain(draft.html), words(view.query)) || 'No text yet',
    files: draft.files.map(({ name }) => name),
    unread: false,
    draft: true,
    folder: 'drafts',
  };
}

const inFolder = (thread: Thread, folder: string) =>
  thread.folder === folder ||
  (folder === 'sent' &&
    thread.folder !== 'trash' &&
    thread.messages.some(({ from }) => from === me));

function matches(row: Row, addresses: string, content: string, view: View, keep?: string) {
  const values = (kind: string) =>
    view.filters.filter((id) => id.startsWith(kind + ':')).map((id) => id.slice(kind.length + 1));
  const from = values('from');
  if (from.length && !from.some((email) => addresses.includes(email))) return false;
  if (view.filters.includes('files') && !row.files.length) return false;
  // The open conversation stays in place after it has been read.
  if (view.filters.includes('unread') && !row.unread && row.id !== keep) return false;
  return words(view.query).every((word) =>
    createHighlightMatcher(word, { ignoreAccents: true }).test(content),
  );
}

export function findRows(threads: Thread[], drafts: Draft[], view: View, keep?: string) {
  const everywhere = searching(view);
  const places = view.filters.filter((id) => id.startsWith('in:')).map((id) => id.slice(3));
  const rows: Row[] = [];
  for (const thread of threads) {
    const placed = places.length
      ? places.some((place) => inFolder(thread, place))
      : everywhere
        ? thread.folder !== 'trash'
        : inFolder(thread, view.folder);
    if (!placed) continue;
    const row = threadRow(thread, drafts, view);
    if (everywhere) {
      const senders = thread.messages.map(({ from }) => from.email).join(' ');
      const people = thread.messages.flatMap(({ from, to, cc = [] }) => [from, ...to, ...cc]);
      const content = [
        row.subject,
        ...people.map(({ name, email }) => name + ' ' + email),
        ...row.files,
        ...thread.messages.map(({ html }) => plain(html)),
      ].join(' ');
      if (!matches(row, senders, content, view, keep)) continue;
    }
    rows.push(row);
  }
  if (places.length ? places.includes('drafts') : everywhere || view.folder === 'drafts') {
    for (const draft of drafts) {
      const row = draftRow(draft, threads, view);
      const content = [row.names, row.subject, plain(draft.html), ...row.files].join(' ');
      if (!everywhere || matches(row, me.email, content, view, keep)) rows.push(row);
    }
  }
  return rows.sort(
    (a, b) =>
      (view.sort === 'oldest' ? a.at - b.at : 0) ||
      (view.sort === 'sender' ? a.names.localeCompare(b.names) : 0) ||
      (view.sort === 'unread' ? Number(b.unread) - Number(a.unread) : 0) ||
      b.at - a.at,
  );
}
