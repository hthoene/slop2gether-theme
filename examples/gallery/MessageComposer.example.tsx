import { useState } from 'react';
import {
  MessageComposer,
  MessageHistory,
  type HistoryMessage,
  type MessageDraft,
  SegmentedControl,
  Typography,
} from '@slop2gether/react';
import { chatReply } from './chat-reply';
import type { Example } from './gallery';

const rooms = [
  {
    value: 'stage',
    label: 'Stage',
    members: ['Nina', 'Remy', 'Sal'],
    question: 'Rain before the curtain rises?',
    reply: 'First knock, cue 12.',
    request: 'Can you send the new cue sheet? We’re marking scripts.',
  },
  {
    value: 'sound',
    label: 'Sound',
    members: ['Remy', 'Sal'],
    question: 'Which thunder take are we using?',
    reply: 'The shorter one from yesterday.',
    request: 'Send it without the fade? I’ll mix live.',
  },
];

function rehearsal(room: (typeof rooms)[number]): HistoryMessage[] {
  return [
    { id: 'question', sender: room.members[0], content: room.question },
    { id: 'reply', sender: 'You', outgoing: true, content: room.reply },
    { id: 'request', sender: room.members[1], content: room.request },
  ];
}

const empty: MessageDraft = { text: '', files: [] };

function RehearsalChat() {
  const [active, setActive] = useState(rooms[0].value);
  const [drafts, setDrafts] = useState<Record<string, MessageDraft>>({});
  const [sent, setSent] = useState<Record<string, HistoryMessage[]>>({});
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
      <MessageHistory
        key={room.value}
        label={room.label}
        style={{ flex: '1 1 0' }}
        messages={[...rehearsal(room), ...messages]}
      />
      <MessageComposer
        key={`draft-${active}`}
        label={`Message to ${room.label}`}
        mentions={room.members}
        placeholder="Message or @"
        draft={drafts[active] ?? empty}
        onChange={update}
        onSend={(draft) => {
          const entry = chatReply(String(messages.length), draft);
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
