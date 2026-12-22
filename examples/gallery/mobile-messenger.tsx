import { useLayoutEffect, useRef, useState } from 'react';
import {
  MessageComposer,
  MessageHistory,
  MobileAppBar,
  MobileSearch,
  Poll,
  SegmentedControl,
  Typography,
  VoiceRecorder,
  type MessageDraft,
  type MessageReaction,
} from '@slop2gether/react';
import { useVoiceRecording } from './voice-recording';
import { PollEditor, type PollDraft } from './poll-editor';
import { NewChat } from './new-chat';
import { reactionOptions, reactTo } from './chat-reactions';
import {
  ChatRow,
  festivalChats,
  festivalStyles,
  isEmpty,
  newChat,
  reply,
  searchChats,
  type Chat,
} from './festival-chats';

type Selection = { chatId: string; postId?: string; fromSearch?: boolean; compose?: boolean };

function ChatSearch({
  chats,
  active,
  open,
}: {
  chats: Chat[];
  active: boolean;
  open: (selection: Selection) => void;
}) {
  const trigger = useRef<HTMLButtonElement>(null);
  const result = useRef<HTMLButtonElement | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const [recent, setRecent] = useState<string[]>([]);

  const results = searchChats(chats, query);

  useLayoutEffect(() => {
    if (!active || !result.current) return;
    trigger.current?.focus({ preventScroll: true });
    dialog.current?.showModal();
    if (result.current.isConnected) {
      result.current.focus({ preventScroll: true });
      result.current.scrollIntoView({ block: 'nearest' });
    }
    result.current = null;
  }, [active]);

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-label="Search all chats"
        aria-haspopup="dialog"
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true });
          dialog.current?.showModal();
        }}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="10" cy="10" r="7" />
          <path d="M15 15l6 6" />
        </svg>
      </button>
      <MobileSearch
        ref={dialog}
        label="Search all chats"
        query={query}
        onQueryChange={setQuery}
        recent={recent}
        onSearch={(term) =>
          setRecent([term, ...recent.filter((item) => item !== term)].slice(0, 4))
        }
        onRemove={(term) => setRecent(recent.filter((item) => item !== term))}
        suggestions={['Piano', 'Ferry', 'Kit']}
        results={results}
        onSelect={(value) => {
          const index = results.findIndex((item) => item.value === value);
          result.current = dialog.current!.querySelectorAll<HTMLButtonElement>('li button')[index];
          const { chatId, postId } = results[index];
          open({ chatId, postId, fromSearch: true });
        }}
      />
    </>
  );
}

type ConversationProps = {
  chat: Chat;
  selection?: Selection;
  back: (read: boolean, hasPreview: boolean) => void;
  showQuote: (id: string) => void;
  react: (id: string, reactions: MessageReaction[]) => void;
  edit: (draft: MessageDraft) => void;
  editPoll: (draft: PollDraft) => void;
  send: (draft: MessageDraft | PollDraft) => void;
};

function Conversation({
  chat,
  selection,
  back,
  showQuote,
  react,
  edit,
  editPoll,
  send,
}: ConversationProps) {
  const active = !!selection;
  const [votes, setVotes] = useState<Record<string, string>>({});
  const screen = useRef<HTMLDivElement>(null);
  const { name, posts, draft, unread } = chat;
  const voice = useVoiceRecording(screen, (file) =>
    edit({ ...draft, files: [...draft.files, file] }),
  );

  useLayoutEffect(() => {
    if (active && !screen.current?.contains(document.activeElement)) {
      if (selection?.compose) screen.current?.querySelector('textarea')?.focus();
      else screen.current?.querySelector('button')?.focus({ preventScroll: true });
    }
  }, [active]);

  function close() {
    screen.current?.querySelectorAll('audio').forEach((audio) => audio.pause());
    // MessageHistory removes its divider once the reader reaches the end.
    back(!screen.current?.querySelector('.s2g-message-divider'), voice.state === 'preview');
  }

  return (
    <div
      hidden={!active}
      ref={screen}
      role="group"
      aria-label={name}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || event.defaultPrevented || event.nativeEvent.isComposing)
          return;
        event.preventDefault();
        event.stopPropagation();
        close();
      }}
    >
      <MobileAppBar
        headingAs="h3"
        heading={name}
        actions={
          chat.members && (
            <PollEditor
              draft={chat.pollDraft}
              edit={editPoll}
              send={send}
              disabled={voice.state !== 'idle' && voice.state !== 'preview'}
            />
          )
        }
        back={{
          label: selection?.fromSearch ? 'Back to search results' : 'Back to chats',
          onClick: close,
        }}
      />
      {!posts.length && (
        <Typography variant="caption">
          {chat.members
            ? 'Start a group conversation with ' + name
            : 'Send your first message to ' + name}
          .
        </Typography>
      )}
      <MessageHistory
        key={posts.length}
        label={name}
        messages={posts.map((post) =>
          post.poll
            ? {
                ...post,
                content: (
                  <Poll
                    {...post.poll}
                    value={votes[post.id]}
                    onValueChange={(value) => setVotes({ ...votes, [post.id]: value })}
                  />
                ),
              }
            : post,
        )}
        highlightedId={selection?.postId}
        onQuoteClick={showQuote}
        reactions={{
          options: reactionOptions,
          label: ({ sender, time }) => `React to ${sender} at ${time}`,
          onChange: react,
        }}
        replyLabel={({ sender, time }) => `Reply to ${sender} at ${time}`}
        onReply={(id) => {
          const { sender, text } = posts.find((post) => post.id === id)!;
          edit({ ...draft, quote: { id, sender, text } });
          screen.current?.querySelector('textarea')?.focus();
        }}
        initialFirstUnreadId={posts[posts.length - unread]?.id}
      />
      <VoiceRecorder {...voice} />
      <MessageComposer
        label={'Message to ' + name}
        mentions={chat.members}
        placeholder={chat.members ? 'Message or @' : 'Message'}
        draft={draft}
        onChange={edit}
        onSend={send}
      />
    </div>
  );
}

export function MobileMessenger() {
  const [chats, setChats] = useState(festivalChats);
  const [selected, setSelected] = useState<Selection>();
  const [choosing, setChoosing] = useState(false);
  const [filter, setFilter] = useState('all');
  const list = useRef<HTMLDivElement>(null);
  const origin = useRef<HTMLElement | null>(null);
  const minute = useRef(18 * 60 + 12);
  const unread = chats.filter((chat) => chat.unread);
  const visible = filter === 'all' ? chats : unread;

  function start(ids: string[]) {
    const chat = newChat(ids);
    if (!chats.some((item) => item.id === chat.id)) setChats([chat, ...chats]);
    setChoosing(false);
    setSelected({ chatId: chat.id, compose: true });
  }

  function open(id: string) {
    origin.current = list.current?.querySelector(':focus') ?? null;
    setSelected({ chatId: id });
  }

  useLayoutEffect(() => {
    if (selected || choosing || !origin.current) return;
    const target = origin.current.isConnected
      ? origin.current
      : list.current?.querySelector<HTMLInputElement>('input:checked');
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'nearest' });
    origin.current = null;
  }, [selected, choosing]);

  function update(chat: Chat) {
    setChats((items) => items.map((item) => (item.id === chat.id ? chat : item)));
  }

  function send(chat: Chat, draft: MessageDraft | PollDraft) {
    const next = ++minute.current;
    const time = [Math.floor(next / 60) % 24, next % 60]
      .map((n) => String(n).padStart(2, '0'))
      .join(':');
    setSelected({ chatId: chat.id, fromSearch: selected?.fromSearch });
    setChats([reply(chat, draft, time), ...chats.filter((other) => other.id !== chat.id)]);
  }

  return (
    <div className="festival-messenger">
      <style>{festivalStyles}</style>
      <div hidden={!!selected || choosing} ref={list}>
        <MobileAppBar
          headingAs="h3"
          heading="Riverfest chats"
          actions={
            <>
              <ChatSearch chats={chats} active={!selected && !choosing} open={setSelected} />
              <button
                type="button"
                aria-label="New chat"
                onClick={(event) => {
                  origin.current = event.currentTarget;
                  setChoosing(true);
                }}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                >
                  <path d="M12 4H4v16h16v-8M17 3l4 4-9 9H8v-4z" />
                </svg>
              </button>
            </>
          }
        />
        <SegmentedControl
          label="Show chats"
          items={[
            { value: 'all', label: 'All chats' },
            { value: 'unread', label: 'Unread (' + unread.length + ')' },
          ]}
          value={filter}
          onValueChange={setFilter}
        />
        <ul className="festival-list" aria-label="Conversations">
          {visible.map((chat) => (
            <ChatRow key={chat.id} chat={chat} open={() => open(chat.id)} />
          ))}
        </ul>
        {!visible.length && (
          <Typography role="status">
            No unread chats. Choose All chats to see earlier messages.
          </Typography>
        )}
      </div>
      {choosing && <NewChat cancel={() => setChoosing(false)} start={start} />}
      {chats.map((chat) => (
        <Conversation
          key={chat.id}
          chat={chat}
          selection={selected?.chatId === chat.id ? selected : undefined}
          back={(read, hasPreview) => {
            if (isEmpty(chat) && !hasPreview) setChats(chats.filter((item) => item.id !== chat.id));
            else if (read && chat.unread) update({ ...chat, unread: 0 });
            setSelected(undefined);
          }}
          showQuote={(postId) =>
            setSelected({ chatId: chat.id, fromSearch: selected?.fromSearch, postId })
          }
          react={(id, value) => update({ ...chat, posts: reactTo(chat.posts, id, value) })}
          edit={(draft) => update({ ...chat, draft })}
          editPoll={(pollDraft) => update({ ...chat, pollDraft })}
          send={(draft) => send(chat, draft)}
        />
      ))}
    </div>
  );
}
