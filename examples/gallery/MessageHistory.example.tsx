import { useState } from 'react';
import {
  Button,
  MessageComposer,
  MessageHistory,
  Typography,
  type HistoryMessage,
  type MessageDraft,
} from '@slop2gether/react';
import { reactionOptions, reactTo, thumbsUp } from './chat-reactions';
import { chatReply } from './chat-reply';
import type { Example } from './gallery';

const shoot = [
  ['Iris', 'Call time is 18:30. Meet at the ticket booth.'],
  ['Leo', 'Any power on the pier?'],
  ['Iris', 'One socket under the bench. Bring a reel.'],
  ['You', 'I’ll get one from the van.'],
  ['Leo', 'Wind’s picking up. Moving the boom behind the shelter.'],
  ['Iris', 'Can you still get the bell from there?'],
  ['Leo', 'Yes, but I need a clean take without the generator.'],
  ['You', 'Switching to batteries.'],
  ['Iris', 'Last ferry just left the island. We have twelve minutes.'],
  ['Leo', 'Recording the bell now.'],
  ['Iris', 'Keep the gate clear until the cyclists are off.'],
  ['Leo', 'Got it. Generator can go back on.'],
  ['Iris', 'Can we see the whole ramp on the wide lens?'],
  ['Iris', 'I can move the lantern closer to the rail.'],
  ['Leo', 'Ferry lights just came around the headland.'],
  ['Iris', 'Rolling on the wide shot.'],
  ['Leo', 'Sound speed.'],
  ['Iris', 'Cut. Hold the lights for a pickup.'],
].map(([sender, content], index) => ({
  id: String(index),
  sender,
  content,
  reactions: index === 8 ? [{ ...thumbsUp, count: 1 }] : undefined,
  outgoing: sender === 'You',
  time: <time>18:{30 + index}</time>,
}));

const startIndex = 6;
const nextIndex = 13;
const empty: MessageDraft = { text: '', files: [] };

function CrewControls({
  prepend,
  append,
}: {
  prepend: (older: HistoryMessage[]) => void;
  append: (incoming: HistoryMessage) => void;
}) {
  const [start, setStart] = useState(startIndex);
  const [next, setNext] = useState(nextIndex);
  return (
    <div style={{ display: 'flex', gap: 'var(--s2g-space-2)' }}>
      <Button
        style={{ flex: 1 }}
        aria-disabled={!start}
        onClick={() => {
          prepend(shoot.slice(start - 3, start));
          setStart(start - 3);
        }}
      >
        Load older
      </Button>
      <Button
        style={{ flex: 1 }}
        aria-disabled={next === shoot.length}
        onClick={() => {
          append(shoot[next]);
          setNext(next + 1);
        }}
      >
        Receive
      </Button>
    </div>
  );
}

function NightShoot() {
  const [messages, setMessages] = useState<HistoryMessage[]>(shoot.slice(startIndex, nextIndex));
  const [draft, setDraft] = useState(empty);
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--s2g-space-3)',
        maxInlineSize: '26rem',
        blockSize: '36rem',
        marginInline: 'auto',
      }}
    >
      <div>
        <strong>Last ferry · Night shoot</strong>
        <Typography variant="caption">Try incoming crew messages and reply locally.</Typography>
      </div>
      <CrewControls
        prepend={(older) => setMessages([...older, ...messages])}
        append={(incoming) => setMessages([...messages, incoming])}
      />
      <MessageHistory
        label="Film crew"
        messages={messages}
        reactions={{
          options: reactionOptions,
          label: ({ sender }) => `React to ${sender}’s message`,
          onChange: (id, value) => setMessages(reactTo(messages, id, value)),
        }}
        initialFirstUnreadId="8"
        style={{ flex: 1 }}
      />
      <MessageComposer
        label="Reply to crew"
        placeholder="Message"
        draft={draft}
        onChange={setDraft}
        onSend={(reply) => {
          setMessages([...messages, chatReply('reply-' + messages.length, reply)]);
          setDraft(empty);
        }}
      />
    </div>
  );
}

export default {
  group: 'Data',
  render: NightShoot,
  icon: 'M3 3h14v11H8l-5 4z M7 7h6M7 10h4M10 18h6l5 4V9',
} satisfies Example;
