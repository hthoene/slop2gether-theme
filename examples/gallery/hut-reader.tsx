import { useEffect, useRef, useState } from 'react';
import {
  ActionMenu,
  AttachmentPreview,
  Avatar,
  Button,
  EmptyState,
  IconButton,
  SelectionActions,
  Toolbar,
  type ToolbarItem,
} from '@slop2gether/react';
import { createHighlightMatcher } from '@slop2gether/theme/components/highlight.mjs';
import { MailBody } from './hut-body';
import { Composer } from './hut-composer';
import { everyone } from './hut-drafts';
import { save, useFile, type Attachment } from './hut-files';
import { Icon, paths } from './hut-icons';
import { moveItems, runCommand } from './hut-list';
import { me, type Message, type Person, type Thread } from './hut-mail';
import { plain, words } from './hut-search';
import type { MailWindow } from './hut-window';

const stored = ({ folder }: Thread) => folder === 'archive' || folder === 'trash';
const icon = (name: keyof typeof paths) => <Icon path={paths[name]} />;

function ReaderTools({ app, thread }: { app: MailWindow; thread: Thread }) {
  const act = (action: string): ToolbarItem['onClick'] => {
    return ({ detail }) => {
      // A keyboard user stays in the toolbar. After a click the list takes over.
      const keepFocus = detail === 0;
      if (action === 'delete') app.remove(undefined, keepFocus);
      else if (action.startsWith('to:')) app.move(action.slice(3), undefined, keepFocus);
      else runCommand(app, action);
    };
  };
  const item = (id: string, label: string, name: keyof typeof paths, shortcut: string) => ({
    id: name,
    label,
    icon: icon(name),
    iconOnly: true,
    shortcut,
    onClick: act(id),
  });
  const kept = stored(thread);
  const several = everyone(thread).length > 1;
  return (
    <div className="hut-tools">
      <Toolbar
        label="Message actions"
        groups={[
          {
            id: 'answer',
            label: 'Answer',
            items: [
              { ...item('reply', 'Reply', 'reply', 'R'), iconOnly: false },
              ...(several ? [item('replyAll', 'Reply all', 'replyAll', 'A')] : []),
              item('forward', 'Forward', 'forward', 'F'),
            ],
          },
          {
            id: 'sort',
            label: 'Put away',
            items: [
              kept
                ? item('to:inbox', 'Move to Inbox', 'inbox', 'E')
                : item('to:archive', 'Archive', 'archive', 'E'),
              thread.unread
                ? item('read', 'Mark as read', 'read', 'U')
                : item('unread', 'Mark as unread', 'unread', 'U'),
              {
                ...item('delete', 'Delete', 'trash', 'Delete'),
                disabled: thread.folder === 'trash',
              },
            ],
          },
        ]}
      />
      <ActionMenu
        className="hut-move"
        label="Move to"
        items={moveItems(thread.folder)}
        onAction={(action) => runCommand(app, action)}
      />
    </div>
  );
}

function Received({ attachment }: { attachment: Attachment }) {
  const file = useFile(attachment);
  if (!file) return <div className="hut-file">{attachment.name}</div>;
  return (
    <div className="hut-file">
      <AttachmentPreview file={file} />
      <IconButton label={'Save ' + file.name} title="Save" onClick={() => save(file)}>
        {icon('save')}
      </IconButton>
    </div>
  );
}

const list = (people: Person[]) =>
  people.map(({ name, email }) => (email === me.email ? 'me' : name)).join(', ');

const longTime = (at: number) =>
  new Date(at).toLocaleString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

type MessageProps = { message: Message; app: MailWindow; open: boolean; toggle?: () => void };

function MessageView({ message, app, open, toggle }: MessageProps) {
  const { from, to, cc = [], at, html, files, sending, id } = message;
  const text = plain(html);
  const heading = (
    <>
      <Avatar name={from.name} aria-hidden="true" />
      <span className="hut-message-names">
        <strong>{from === me ? 'You' : from.name}</strong>
        {open ? (
          <span>
            To {list(to)}
            {cc.length > 0 && `, Cc ${list(cc)}`}
          </span>
        ) : (
          <span className="hut-message-start">{text}</span>
        )}
      </span>
      {!open && files.length > 0 && (
        <span className="hut-message-clip" role="img" aria-label="Has attachment">
          {icon('clip')}
        </span>
      )}
      <time dateTime={new Date(at).toISOString()}>{longTime(at)}</time>
    </>
  );
  return (
    <article className="hut-message" aria-label={`${from.name}, ${longTime(at)}`}>
      {toggle ? (
        <button type="button" aria-expanded={open} className="hut-message-head" onClick={toggle}>
          {heading}
        </button>
      ) : (
        <div className="hut-message-head">{heading}</div>
      )}
      {open && (
        <div className="hut-message-content">
          <MailBody html={html} words={words(app.view.query)} />
          {files.length > 0 && (
            <div className="hut-files" role="group" aria-label="Attachments">
              {files.map((file) => (
                <Received key={file.id} attachment={file} />
              ))}
            </div>
          )}
          {sending && (
            <p className="hut-sending">
              Sending shortly <Button onClick={() => app.box.undo(id)}>Undo send</Button>
            </p>
          )}
        </div>
      )}
    </article>
  );
}

function Conversation({ app, thread }: { app: MailWindow; thread: Thread }) {
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const { messages, subject, id } = thread;
  const terms = words(app.view.query);
  const { test } = createHighlightMatcher(terms, { ignoreAccents: true });
  const drafts = app.box.drafts.filter((draft) => draft.thread === id);
  const last = messages.at(-1)!;
  const scroller = useRef<HTMLDivElement>(null);
  const draftId = app.openDraft?.id;

  // A row in Drafts leads to the text itself, below the messages it answers.
  useEffect(() => {
    if (!draftId) return;
    scroller.current!.querySelector('.hut-composer')?.scrollIntoView({ block: 'nearest' });
  }, [draftId]);

  return (
    <div className="hut-scroll" ref={scroller}>
      <h3 className="hut-subject" tabIndex={-1}>
        {subject}
      </h3>
      {messages.map((message) => {
        const open =
          toggled[message.id] ?? (message === last || message.sending || test(plain(message.html)));
        return (
          <MessageView
            key={message.id}
            message={message}
            app={app}
            open={open}
            toggle={
              messages.length > 1
                ? () => setToggled({ ...toggled, [message.id]: !open })
                : undefined
            }
          />
        );
      })}
      {drafts.map((draft) =>
        draft.closed && draft.id !== draftId ? (
          <div className="hut-kept" key={draft.id}>
            <span className="hut-draft-mark">Draft</span>
            <span>{plain(draft.html) || 'No text yet'}</span>
            <Button onClick={() => app.resume(draft.id)}>Continue</Button>
          </div>
        ) : (
          <Composer key={draft.id} app={app} draft={draft} thread={thread} />
        ),
      )}
    </div>
  );
}

function Selection({ app }: { app: MailWindow }) {
  const chosen = app.rows.filter(({ id }) => app.selected.includes(id));
  const threads = chosen.filter(({ kind }) => kind === 'thread');
  const unread = threads.some((row) => row.unread);
  const files = chosen.reduce((sum, row) => sum + row.files.length, 0);
  return (
    <>
      <SelectionActions
        aria-label="Selected mail"
        count={chosen.length}
        clearLabel="Clear"
        onClear={app.clearSelection}
      >
        {threads.length > 0 && (
          <>
            <Button onClick={() => app.move('archive')}>{icon('archive')} Archive</Button>
            <Button onClick={() => app.markUnread(!unread)}>
              {icon(unread ? 'read' : 'unread')} {unread ? 'Mark as read' : 'Mark as unread'}
            </Button>
            <ActionMenu
              className="hut-move"
              label="Move to"
              items={moveItems()}
              onAction={(action) => runCommand(app, action)}
            />
          </>
        )}
        <Button onClick={() => app.remove()}>{icon('trash')} Delete</Button>
      </SelectionActions>
      <div className="hut-scroll">
        <h3 className="hut-subject" tabIndex={-1}>
          {chosen.length} {chosen.length === 1 ? 'conversation' : 'conversations'}
          {files > 0 && <small>{files === 1 ? '1 attachment' : `${files} attachments`}</small>}
        </h3>
        <ul className="hut-chosen">
          {chosen.map((row) => (
            <li key={row.id}>
              <strong>{row.subject}</strong>
              <span>{row.names}</span>
              {row.files.length > 0 && <span>{row.files.join(', ')}</span>}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

export function Reader({ app }: { app: MailWindow }) {
  const { thread, openDraft, picking } = app;
  if (picking) return <Selection app={app} />;
  if (thread)
    return (
      <>
        <ReaderTools app={app} thread={thread} />
        <Conversation key={thread.id} app={app} thread={thread} />
      </>
    );
  if (openDraft)
    return (
      <div className="hut-scroll hut-new">
        <Composer key={openDraft.id} app={app} draft={openDraft} />
      </div>
    );
  return (
    <EmptyState
      headingAs="h3"
      heading="No message open"
      description="Choose one from the list, or press ↓ to open the first."
    />
  );
}
