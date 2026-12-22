import { useEffect, useRef, useState } from 'react';
import { plain } from './hut-search';
import { nextId, sampleDrafts, startDraft, untouched, type Draft } from './hut-drafts';
import { clock, contacts, mail, me, type Message, type Person, type Thread } from './hut-mail';

/** Seconds in which a sent message can still be called back. */
const callBack = 10;

type Undo = { id: string; run: () => void };
export type MailNotice = { id: string; text: string; undo: boolean };

const personFor = (email: string): Person =>
  contacts.find((contact) => contact.email === email.toLowerCase()) ?? { name: email, email };

function messageFrom(draft: Draft): Message {
  const list = (emails: string[], query: string) =>
    [...emails, query.trim()].filter(Boolean).map(personFor);
  return {
    id: nextId('message'),
    from: me,
    to: list(draft.to, draft.toQuery),
    cc: list(draft.cc, draft.ccQuery),
    at: clock(),
    html: draft.html,
    files: draft.files,
    sending: true,
  };
}

export function useMailbox() {
  const [threads, setThreads] = useState(mail);
  const [drafts, setDrafts] = useState(() => sampleDrafts(mail));
  const [notice, setNotice] = useState<MailNotice>();
  const undos = useRef<Undo[]>([]);
  const timers = useRef(new Map<string, number>());

  useEffect(() => {
    const running = timers.current;
    return () => running.forEach((timer) => clearTimeout(timer));
  }, []);

  function report(text: string, run?: Undo['run'], id = nextId('change')) {
    if (run) undos.current.push({ id, run });
    setNotice({ id, text, undo: Boolean(run) });
  }

  /** Change the folder or the unread state, and keep the previous values for undo. */
  function change(
    ids: string[],
    values: Partial<Pick<Thread, 'folder' | 'unread'>>,
    text: string,
    onUndo: () => void,
  ) {
    const before = new Map(
      threads
        .filter(({ id }) => ids.includes(id))
        .map(({ id, folder, unread }) => [id, { folder, unread }]),
    );
    const next = threads.map((item) => (ids.includes(item.id) ? { ...item, ...values } : item));
    setThreads(next);
    report(text, () => {
      setThreads((items) => items.map((item) => ({ ...item, ...before.get(item.id) })));
      onUndo();
    });
    return next;
  }

  const read = (id: string) =>
    setThreads((items) =>
      items.map((item) => (item.id === id && item.unread ? { ...item, unread: false } : item)),
    );

  function begin(...options: Parameters<typeof startDraft>) {
    const draft = startDraft(...options);
    setDrafts((items) => [draft, ...items]);
    return draft.id;
  }

  const edit = (id: string, values: Partial<Draft>) =>
    setDrafts((items) =>
      items.map((item) =>
        item.id === id ? { ...item, at: 'closed' in values ? item.at : clock(), ...values } : item,
      ),
    );

  /** Close a draft. It stays in Drafts unless nothing was written. */
  function close(id: string) {
    setDrafts((items) =>
      items
        .filter((item) => item.id !== id || !untouched(item))
        .map((item) => (item.id === id ? { ...item, closed: true } : item)),
    );
  }

  const tidy = (keep: (draft: Draft) => boolean) =>
    setDrafts((items) => {
      const kept = items.filter((item) => keep(item) || !untouched(item));
      return kept.length === items.length ? items : kept;
    });

  function discard(ids: string[], onUndo: () => void) {
    const removed = drafts.filter(({ id }) => ids.includes(id));
    const next = drafts.filter(({ id }) => !ids.includes(id));
    setDrafts(next);
    report(removed.length === 1 ? 'Draft discarded' : `${removed.length} drafts discarded`, () => {
      setDrafts((items) => [...removed, ...items]);
      onUndo();
    });
    return next;
  }

  function send(draft: Draft, onUndo: () => void) {
    const message = messageFrom(draft);
    const thread: Thread | undefined = draft.thread
      ? undefined
      : {
          id: nextId('thread'),
          subject: draft.subject.trim() || 'No subject',
          folder: 'sent',
          unread: false,
          messages: [message],
        };
    setDrafts((items) => items.filter(({ id }) => id !== draft.id));
    setThreads((items) =>
      thread
        ? [thread, ...items]
        : items.map((item) =>
            item.id === draft.thread ? { ...item, messages: [...item.messages, message] } : item,
          ),
    );
    timers.current.set(
      message.id,
      window.setTimeout(() => {
        timers.current.delete(message.id);
        undos.current = undos.current.filter(({ id }) => id !== message.id);
        setThreads((items) =>
          items.map((item) => ({
            ...item,
            messages: item.messages.map((entry) =>
              entry.id === message.id ? { ...entry, sending: false } : entry,
            ),
          })),
        );
        setNotice((current) =>
          current?.id === message.id
            ? { id: nextId('change'), text: 'Sent in this example only', undo: false }
            : current,
        );
      }, callBack * 1000),
    );
    const names = message.to.map(({ name }) => name).join(', ');
    report(
      `Sending to ${names} in ${callBack} seconds`,
      () => {
        clearTimeout(timers.current.get(message.id));
        timers.current.delete(message.id);
        setThreads((items) =>
          items
            .filter(({ id }) => id !== thread?.id)
            .map((item) => ({
              ...item,
              messages: item.messages.filter(({ id }) => id !== message.id),
            })),
        );
        setDrafts((items) => [{ ...draft, closed: false }, ...items]);
        onUndo();
      },
      message.id,
    );
    return thread?.id;
  }

  /** Undo one change by its ID, or the latest one. */
  function undo(id = undos.current.at(-1)?.id) {
    const entry = undos.current.find((item) => item.id === id);
    if (!entry) return;
    undos.current = undos.current.filter((item) => item !== entry);
    entry.run();
    setNotice((current) => (current?.id === entry.id ? undefined : current));
  }

  return {
    threads,
    drafts,
    notice,
    dismiss: () => setNotice(undefined),
    change,
    read,
    begin,
    edit,
    close,
    tidy,
    discard,
    send,
    undo,
  };
}

export type Mailbox = ReturnType<typeof useMailbox>;

/** Mentioning an attachment without adding one is easy to miss. */
export const missesFile = ({ html, files }: Draft) =>
  !files.length && /\battach(ed|ment|ments|ing)?\b/i.test(plain(html));
