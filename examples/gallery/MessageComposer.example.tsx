import { useLayoutEffect, useRef, useState } from 'react';
import {
  MessageComposer,
  type MessageDraft,
  SegmentedControl,
  Typography,
} from '@slop2gether/react';
import type { Example } from './gallery';

const rooms = [
  {
    value: 'stage',
    label: 'Stage',
    sender: 'Nina',
    question: 'Rain before the curtain rises?',
    reply: 'First knock, cue 12.',
    request: 'Can you send the new cue sheet? We’re marking scripts.',
  },
  {
    value: 'sound',
    label: 'Sound',
    sender: 'Remy',
    question: 'Which thunder take are we using?',
    reply: 'The shorter one from yesterday.',
    request: 'Send it without the fade? I’ll mix live.',
  },
];

type Entry = { text: string; sender?: string; names?: string[] };

function Transcript({ entries, room }: { entries: Entry[]; room: string }) {
  const log = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = log.current!;
    let following = true;
    function track() {
      following = node.scrollHeight - node.clientHeight - node.scrollTop <= 1;
    }
    function follow() {
      if (following) node.scrollTop = node.scrollHeight;
    }
    follow();
    const observer = new ResizeObserver(follow);
    observer.observe(node);
    node.addEventListener('scroll', track);
    return () => {
      observer.disconnect();
      node.removeEventListener('scroll', track);
    };
  }, [room, entries.length]);

  return (
    <div
      ref={log}
      role="log"
      aria-label={room}
      tabIndex={0}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--s2g-space-3)',
        overflow: 'auto',
        padding: 'var(--s2g-space-1)',
        flex: '1 1 0',
      }}
    >
      {entries.map(({ sender, text, names }, index) => (
        <div
          key={index}
          style={{
            marginBlockStart: index === 0 ? 'auto' : undefined,
            alignSelf: sender ? 'flex-start' : 'flex-end',
            maxInlineSize: '84%',
            overflowWrap: 'anywhere',
          }}
        >
          <Typography variant="caption" style={{ textAlign: sender ? 'start' : 'end' }}>
            {sender ?? 'You'}
          </Typography>
          <div
            style={{
              whiteSpace: 'pre-wrap',
              background: sender ? 'var(--s2g-surface-sunken)' : 'var(--s2g-accent)',
              color: sender ? 'var(--s2g-text)' : 'var(--s2g-on-accent)',
              borderRadius: 'var(--s2g-radius-md)',
              padding: 'var(--s2g-space-2) var(--s2g-space-3)',
            }}
          >
            {text}
            {names?.map((name, i) => (
              <div key={i}>
                <strong>
                  <bdi>{name}</bdi>
                </strong>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

const empty: MessageDraft = { text: '', files: [] };

function RehearsalChat() {
  const [active, setActive] = useState(rooms[0].value);
  const [drafts, setDrafts] = useState<Record<string, MessageDraft>>({});
  const [sent, setSent] = useState<Record<string, Entry[]>>({});
  const room = rooms.find(({ value }) => value === active)!;
  const messages = sent[active] ?? [];
  const update = (draft: MessageDraft) => setDrafts({ ...drafts, [active]: draft });

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--s2g-space-3)',
        maxInlineSize: '26rem',
        blockSize: '32rem',
        marginInline: 'auto',
      }}
    >
      <div>
        <strong>Dress rehearsal</strong>
        <Typography variant="caption">Messages and files stay on this page.</Typography>
      </div>
      <SegmentedControl
        label="Conversation"
        items={rooms}
        value={active}
        onValueChange={setActive}
      />
      <Transcript
        room={room.label}
        entries={[
          { sender: room.sender, text: room.question },
          { text: room.reply },
          { sender: room.sender, text: room.request },
          ...messages,
        ]}
      />
      <MessageComposer
        key={active}
        label={`Message to ${room.label}`}
        placeholder="Message"
        draft={drafts[active] ?? empty}
        onChange={update}
        onSend={({ text, files }) => {
          const entry = { text: text.trim(), names: files.map((file) => file.name) };
          setSent({ ...sent, [active]: [...messages, entry] });
          update(empty);
        }}
      />
    </div>
  );
}

export default {
  group: 'Fields',
  render: RehearsalChat,
  icon: 'M4 4h16v13H9l-5 4zM8 9h8M8 13h5',
} satisfies Example;
