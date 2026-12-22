import { useLayoutEffect, useRef, useState } from 'react';
import {
  Button,
  FormField,
  MobileNavigationStack,
  MobileSearch,
  SegmentedControl,
  SelectionActions,
  Stack,
  Textarea,
  Typography,
} from '@slop2gether/react';
import { mail, mailStyles, MessageRow, type Message } from './cinema-mail';

const folders = ['Inbox', 'Drafts', 'Archive'].map((label) => ({ label, value: label }));
const padding = 'var(--s2g-space-4)';

function folderOf(message: Message) {
  return message.archived ? 'Archive' : 'Inbox';
}

function Thread({
  message,
  update,
}: {
  message: Message;
  update: (changes: Partial<Message>) => void;
}) {
  const { sender, time, subject, body, draft, replies } = message;
  const editor = useRef<HTMLTextAreaElement>(null);

  function send() {
    update({ draft: '', replies: [...replies, draft.trim()] });
    editor.current?.focus();
  }

  return (
    <Stack gap="large" style={{ padding }}>
      <Stack gap="small">
        <Typography as="h4" variant="title">
          {subject}
        </Typography>
        <Typography variant="caption">
          {sender} · {time} · To Projection
        </Typography>
      </Stack>
      <Typography>{body}</Typography>
      {replies.map((reply, index) => (
        <Stack key={index} gap="small">
          <Typography variant="caption">You · Sent in this demo</Typography>
          <Typography style={{ whiteSpace: 'pre-wrap' }}>{reply}</Typography>
        </Stack>
      ))}
      <FormField
        label={`Reply to ${sender}`}
        hint="Drafts and replies stay here until you reset or reload."
      >
        <Textarea
          ref={editor}
          rows={4}
          value={draft}
          onChange={(event) => update({ draft: event.target.value })}
        />
      </FormField>
      <Button variant="primary" disabled={!draft.trim()} onClick={send}>
        Send reply
      </Button>
    </Stack>
  );
}

function SearchMail({ messages, read }: { messages: Message[]; read: (id: string) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const [recent, setRecent] = useState<string[]>([]);
  const words = query.toLowerCase().trim().split(/\s+/);
  const results = messages
    .filter(({ sender, subject, body, draft, replies }) => {
      const text = [sender, subject, body, draft, ...replies].join(' ').toLowerCase();
      return words.every((word) => text.includes(word));
    })
    .map((message) => ({
      value: message.id,
      label: message.subject,
      detail: [message.sender, folderOf(message), message.draft && 'Draft']
        .filter(Boolean)
        .join(' · '),
    }));

  return (
    <>
      <button
        type="button"
        aria-label="Search all mail"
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
        label="Search all mail"
        query={query}
        onQueryChange={setQuery}
        recent={recent}
        onSearch={(term) =>
          setRecent([term, ...recent.filter((item) => item !== term)].slice(0, 4))
        }
        onRemove={(term) => setRecent(recent.filter((item) => item !== term))}
        suggestions={['Reel', 'Piano', 'Salt Flats']}
        results={results}
        onSelect={read}
      />
    </>
  );
}

export function MobileInbox() {
  const [messages, setMessages] = useState(mail);
  const [folder, setFolder] = useState('Inbox');
  const [thread, setThread] = useState<string>();
  const [open, setOpen] = useState<string>();
  const [moved, setMoved] = useState<string>();
  const [selection, setSelection] = useState<string[]>([]);
  const [batch, setBatch] = useState<string[]>([]);
  const listRef = useRef<HTMLUListElement>(null);
  const undo = useRef<HTMLButtonElement>(null);
  const active = messages.find(({ id }) => id === thread);
  const drafts = folder === 'Drafts';
  const visible = messages.filter((message) =>
    drafts ? message.draft : folderOf(message) === folder || message.id === moved,
  );

  useLayoutEffect(() => {
    if (batch.length) undo.current?.focus({ preventScroll: true });
  }, [batch]);

  function update(ids: string[], changes: Partial<Message>) {
    setMessages((items) =>
      items.map((item) => (ids.includes(item.id) ? { ...item, ...changes } : item)),
    );
  }

  function read(id: string) {
    setOpen(undefined);
    update([id], { unread: false });
    setThread(id);
  }

  function move({ id, archived }: Message) {
    setOpen(undefined);
    setBatch([]);
    setMoved(moved === id ? undefined : id);
    update([id], { archived: !archived });
  }

  function select(id: string) {
    setOpen(undefined);
    setBatch([]);
    setSelection(
      selection.includes(id) ? selection.filter((item) => item !== id) : [...selection, id],
    );
  }

  function clearSelection() {
    listRef.current?.querySelector<HTMLInputElement>('input:checked')?.focus();
    setSelection([]);
  }

  function moveSelection() {
    update(selection, { archived: folder === 'Inbox' });
    setMoved(undefined);
    setBatch(selection);
    setSelection([]);
  }

  const actions = (
    <>
      {selection.length > 0 && (
        <SelectionActions
          aria-label="Selected messages"
          count={selection.length}
          clearLabel="Clear"
          onClear={clearSelection}
        >
          <Button variant="primary" onClick={moveSelection}>
            {folder === 'Inbox' ? 'Archive' : 'Restore'}
          </Button>
        </SelectionActions>
      )}
      {batch.length > 0 && (
        <div className="cinema-undo">
          <span role="status">
            {batch.length} {folder === 'Inbox' ? 'archived' : 'restored'}
          </span>
          <Button
            ref={undo}
            onClick={() => {
              update(batch, { archived: folder === 'Archive' });
              setBatch([]);
              listRef.current?.focus();
            }}
          >
            Undo
          </Button>
        </div>
      )}
      <SearchMail messages={messages} read={read} />
    </>
  );

  const list = (
    <div style={{ padding: 'var(--s2g-space-3)' }}>
      <SegmentedControl
        label="Mailbox"
        items={folders}
        value={folder}
        onValueChange={(next) => {
          setFolder(next);
          setSelection([]);
          setBatch([]);
          setMoved(undefined);
          setOpen(undefined);
        }}
      />
      <ul ref={listRef} tabIndex={-1} className="s2g-swipe-list" aria-label={folder}>
        {visible.map((message) => (
          <MessageRow
            key={message.id}
            message={message}
            drafts={drafts}
            selecting={selection.length > 0}
            checked={selection.includes(message.id)}
            select={() => select(message.id)}
            moved={moved === message.id}
            open={open === message.id}
            toggle={(next) => setOpen(next ? message.id : undefined)}
            read={() => read(message.id)}
            move={() => move(message)}
          />
        ))}
      </ul>
      {!visible.length && (
        <Typography role="status" style={{ paddingBlock: padding }}>
          {drafts ? 'Start a reply in any message to keep a draft here.' : `${folder} is empty.`}
        </Typography>
      )}
    </div>
  );

  return (
    <>
      <style>{mailStyles}</style>
      <MobileNavigationStack
        className="cinema-mail"
        headingAs="h3"
        root={{
          id: 'mail',
          heading: 'Booth mail',
          actions,
          children: list,
        }}
        path={
          active
            ? [
                {
                  id: active.id,
                  heading: 'Message',
                  actions: (
                    <button
                      type="button"
                      onClick={() => {
                        setMoved(undefined);
                        setBatch([]);
                        update([active.id], { archived: !active.archived });
                      }}
                    >
                      {active.archived ? 'Restore' : 'Archive'}
                    </button>
                  ),
                  children: (
                    <Thread message={active} update={(changes) => update([active.id], changes)} />
                  ),
                },
              ]
            : []
        }
        onKeyDown={(event) => {
          if (selection.length && event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            clearSelection();
          }
        }}
        onBack={() => setThread(undefined)}
      />
    </>
  );
}
