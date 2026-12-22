import {
  Avatar,
  type HistoryMessage,
  type MessageDraft,
  type MessageReaction,
  type MobileSearchResult,
  type PollOption,
} from '@slop2gether/react';
import { applause, heart, thumbsUp } from './chat-reactions';
import { Soundcheck, soundcheckLabel } from './soundcheck';
import type { PollDraft } from './poll-editor';
import { chatReply } from './chat-reply';

type Survey = { question: string; options: PollOption[] };
type Post = HistoryMessage & { time: string; text: string; poll?: Survey };

export type Chat = {
  id: string;
  name: string;
  unread: number;
  posts: Post[];
  members?: string[];
  draft: MessageDraft;
  pollDraft?: PollDraft;
};

const empty: MessageDraft = { text: '', files: [] };

function chat(
  id: string,
  name: string,
  unread: number,
  lines: [string, string, string | Survey, MessageReaction[]?, HistoryMessage['content']?][],
  members?: string[],
): Chat {
  const posts = lines.map(([time, sender, message, reactions, attachment], index) => {
    const poll = typeof message === 'string' ? undefined : message;
    const text = typeof message === 'string' ? message : 'Poll: ' + message.question;
    return {
      poll,
      id: String(index),
      sender,
      time,
      content: attachment ?? text,
      reactions,
      outgoing: sender === 'You',
      text,
    };
  });
  return { id, name, unread, posts, members, draft: empty };
}

export const festivalContacts = [
  { id: 'bo', name: 'Bo Ellis', detail: 'Radio host' },
  { id: 'felix', name: 'Felix May', detail: 'Double bass' },
  { id: 'inez', name: 'Inez Vale', detail: 'Backstage passes' },
  { id: 'kit', name: 'Kit Moss', detail: 'River stage sound' },
  { id: 'lena', name: 'Lena Reed', detail: 'Radio producer' },
  { id: 'mara', name: 'Mara Hill', detail: 'River stage manager' },
  { id: 'nia', name: 'Nia Penn', detail: 'Running order' },
  { id: 'rae', name: 'Rae Chen', detail: 'Ferry captain' },
];

export function newChat(ids: string[]) {
  const people = festivalContacts.filter((person) => ids.includes(person.id));
  const names = people.map((person) => person.name);
  const id = people.map((person) => person.id).join('+');
  return chat(id, names.join(', '), 0, [], names.length > 1 ? names : undefined);
}

export const festivalChats = [
  chat(
    'crew',
    'River stage',
    1,
    [
      ['17:40', 'Mara', 'Can you see the wind flags from the desk?'],
      ['17:43', 'You', 'Just the red one. The others are behind the screen.'],
      ['17:46', 'Kit', 'I’ll move them to the rail.'],
      ['17:48', 'You', 'Thanks. Is the brass section here?'],
      ['17:52', 'Mara', 'Two trumpets and a very wet trombone.'],
      ['17:54', 'Kit', 'Last case is off the ferry.'],
      ['17:55', 'You', 'Let’s run the horn check before doors.'],
      ['18:01', 'Kit', 'Line three is humming. Can we swap it?'],
      [
        '18:04',
        'Mara',
        'There’s a spare cable under the piano.',
        [{ ...thumbsUp, count: 2, selected: true }],
      ],
      ['18:07', 'Kit', soundcheckLabel, [{ ...applause, count: 1 }], <Soundcheck />],
      ['18:10', 'Kit', 'One more stand for the solo?'],
      ['18:11', 'Mara', 'I’ve got one. Where does it go?'],
      ['18:12', 'Kit', 'Can you send the stage plot?'],
      [
        '18:12',
        'Mara',
        {
          question: 'Where should we put the solo mic?',
          options: [
            { value: 'piano', label: 'By the piano', otherVotes: 1 },
            { value: 'front', label: 'Downstage centre', otherVotes: 1 },
            { value: 'brass', label: 'With the horns', otherVotes: 0 },
          ],
        },
      ],
    ],
    ['Mara', 'Kit'],
  ),
  chat('inez', 'Inez Vale', 0, [
    ['17:22', 'You', 'The quartet left their passes on the bus.'],
    ['17:31', 'Inez', 'Which entrance are they using?'],
    ['17:36', 'You', 'Towpath, next to the lock.'],
    ['17:56', 'Inez', 'I’ll meet them there.'],
    ['18:02', 'You', 'Did they find you?'],
    ['18:08', 'Inez', 'Yes! All four are backstage.', [{ ...heart, count: 1, selected: true }]],
  ]),
  chat(
    'radio',
    'Radio booth',
    2,
    [
      ['17:28', 'Bo', 'I’ve got a five-minute gap before the live set.'],
      ['17:32', 'You', 'Want to interview the sound crew?'],
      ['17:45', 'Bo', 'Yes, I can fit two people in here.'],
      ['17:58', 'Lena', 'I’m free after the horn check.'],
      ['18:03', 'Bo', 'Meet me at the steps at 18:30.'],
    ],
    ['Bo', 'Lena'],
  ),
  chat('felix', 'Felix May', 0, [
    ['17:45', 'Felix', 'Do we have a quiet spot to tune the double bass?'],
    ['17:58', 'You', 'Try the old ticket office.'],
  ]),
  chat(
    'ferry',
    'Ferry runs',
    1,
    [
      ['17:30', 'You', 'Anyone still on the far bank?'],
      ['17:42', 'Rae', 'Just the piano tuner.'],
      ['17:52', 'Rae', 'He’s on the boat with me now.'],
    ],
    ['Rae', 'Inez'],
  ),
  chat('nia', 'Nia Penn', 0, [
    ['17:16', 'You', 'Did you get the new running order?'],
    ['17:38', 'Nia', 'Yes, I pinned a copy to the piano.'],
  ]),
];

function describe({ text, files }: MessageDraft) {
  return [text.trim(), ...files.map((file) => file.name)].filter(Boolean).join(' · ');
}

export function reply(chat: Chat, draft: MessageDraft | PollDraft, time: string): Chat {
  if ('question' in draft) {
    const options = draft.answers.map((label, index) => ({
      value: String(index),
      label,
      otherVotes: 0,
    }));
    const text = 'Poll: ' + draft.question;
    const post = {
      id: String(chat.posts.length),
      time,
      sender: 'You',
      outgoing: true,
      text,
      content: text,
      poll: { question: draft.question, options },
    };
    return { ...chat, unread: 0, pollDraft: undefined, posts: [...chat.posts, post] };
  }
  const post = {
    ...chatReply(String(chat.posts.length), draft),
    time,
    text: describe(draft),
  };
  return { ...chat, unread: 0, draft: empty, posts: [...chat.posts, post] };
}

function pollPreview({ pollDraft }: Chat) {
  if (!pollDraft) return '';
  const line = [pollDraft.question, ...pollDraft.answers].find((text) => text.trim());
  return line ? 'Poll draft: ' + line : '';
}

export function isEmpty(chat: Chat) {
  return !chat.posts.length && !describe(chat.draft) && !pollPreview(chat);
}

function summary(post: Post) {
  return post.sender + ': ' + post.text;
}

function preview(chat: Chat) {
  const draft = describe(chat.draft);
  if (draft) return 'Draft: ' + draft;
  if (chat.draft.quote)
    return 'Replying to ' + chat.draft.quote.sender + ': ' + chat.draft.quote.text;
  const poll = pollPreview(chat);
  if (poll) return poll;
  const last = chat.posts.at(-1);
  return last ? summary(last) : '';
}

type ChatResult = MobileSearchResult & { chatId: string; postId?: string };

export function searchChats(chats: Chat[], query: string) {
  const results: ChatResult[] = [];
  if (!query.trim()) return results;
  const words = query.trim().toLowerCase().split(/\s+/);
  for (const chat of chats) {
    const { id, name, posts } = chat;
    const matches = (line: string) => {
      const text = (name + ' ' + line).toLowerCase();
      return words.every((word) => text.includes(word));
    };
    const draft = describe(chat.draft);
    const poll = pollPreview(chat);
    if (matches('') || (draft && matches('Draft: ' + draft)) || (poll && matches(poll))) {
      results.push({ value: id, chatId: id, label: name, detail: preview(chat) });
    }
    for (const post of [...posts].reverse()) {
      const detail = summary(post);
      if (!matches(detail)) continue;
      if (!words.some((word) => detail.toLowerCase().includes(word))) continue;
      results.push({
        value: id + '/' + post.id,
        chatId: id,
        postId: post.id,
        label: name + ' · ' + post.time,
        detail,
      });
    }
  }
  return results;
}

export function ChatRow({ chat, open }: { chat: Chat; open: () => void }) {
  const last = chat.posts.at(-1);
  return (
    <li>
      <button
        className="festival-row"
        type="button"
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true });
          open();
        }}
      >
        <Avatar aria-hidden="true" name={chat.name} />
        <strong>{chat.name}</strong>
        {last && <time>{last.time}</time>}
        <span className="festival-preview" dir="auto">
          {preview(chat)}
        </span>
        {chat.unread > 0 && (
          <span className="festival-count" role="img" aria-label={chat.unread + ' unread'}>
            {chat.unread}
          </span>
        )}
      </button>
    </li>
  );
}

export const festivalStyles = `
  .festival-messenger {
    --s2g-control-height: 2.75rem;
    block-size: clamp(22rem, 80dvh, 39rem);
    max-inline-size: 25rem;
    margin-inline: auto;
    border: var(--s2g-border-width) solid var(--s2g-border);
    border-radius: var(--s2g-radius-lg);
    background: var(--s2g-page);
    overflow: clip;

    & > div:not([hidden]) {
      display: flex;
      flex-direction: column;
      block-size: 100%;
      gap: var(--s2g-space-3);
      padding: 0 var(--s2g-space-3) var(--s2g-space-3);
      box-sizing: border-box;
      overflow: auto;
    }

    & .s2g-mobile-app-bar {
      margin-inline: calc(-1 * var(--s2g-space-3));
      flex: none;
    }

    & .s2g-contact-picker {
      --s2g-contact-picker-height: none;
      flex: 1;
      min-block-size: 15rem;
    }
    & .s2g-message-history { flex: 1; min-block-size: 10rem; }
    & .s2g-message-line:has(.s2g-poll) { inline-size: 100%; }
    & .s2g-message-history .s2g-message-line > .s2g-message-body:has(> .s2g-poll) {
      inline-size: 100%;
      background: var(--s2g-surface-sunken);
      color: var(--s2g-text);
    }
    & .s2g-segmented-control > label { padding-inline: var(--s2g-space-1); }

    & .festival-list {
      list-style: none;
      overflow: auto;
      margin: 0;
      padding: 0;
    }

    & .festival-row {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) auto;
      align-items: center;
      gap: var(--s2g-space-1) var(--s2g-space-3);
      inline-size: 100%;
      padding: var(--s2g-space-3) var(--s2g-space-1);
      font: inherit;
      text-align: start;
      border: 0;
      color: inherit;
      background: transparent;
      cursor: pointer;

      & .s2g-avatar { grid-row: span 2; }
      & time, & .festival-preview {
        color: var(--s2g-text-secondary);
        font-size: var(--s2g-font-size-sm);
      }
      & time { justify-self: end; }
      & strong:has(+ .festival-preview) { grid-column: span 2; }
      & strong, & .festival-preview {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      & .festival-preview:last-child { grid-column: span 2; }
      & .festival-count {
        display: grid;
        place-items: center;
        justify-self: end;
        min-inline-size: var(--s2g-space-5);
        min-block-size: var(--s2g-space-5);
        border-radius: var(--s2g-radius-pill);
        color: var(--s2g-on-accent);
        background: var(--s2g-accent);
        font-weight: var(--s2g-weight-semibold);
        font-size: var(--s2g-font-size-sm);
        line-height: 1;
      }
      &:focus-visible {
        outline: var(--s2g-focus-width) solid var(--s2g-accent-text);
        outline-offset: calc(-1 * var(--s2g-focus-width));
      }
      @media (prefers-reduced-motion: no-preference) {
        transition: background-color var(--s2g-motion-duration-fast) var(--s2g-motion-easing);
      }
      @media (hover: hover) {
        &:hover { background: var(--s2g-surface); }
      }
      &:active { background: var(--s2g-surface-sunken); }
    }

    & .festival-list > li + li { border-block-start: var(--s2g-border-width) solid var(--s2g-border); }
  }
`;
