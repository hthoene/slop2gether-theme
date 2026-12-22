import { useRef, useState } from 'react';
import {
  AssistantActivity,
  Button,
  MessageComposer,
  MessageHistory,
  MessageRevision,
  Popover,
  type HistoryMessage,
} from '@slop2gether/react';
import {
  currentStep,
  ask,
  course,
  isWorking,
  siblings,
  stop,
  type Desk,
  type PersonTurn,
} from './salt-state';
import { knownRequests, order, partsOf, type AssistantTurn } from './salt-script';
import { AssistantTurnView } from './salt-turn';

type TalkProps = {
  desk: Desk;
  working?: AssistantTurn;
  change: (next: (desk: Desk) => Desk) => void;
  onOpenSource: (id: string) => void;
};

function activityOf(turn?: AssistantTurn) {
  if (!turn) return undefined;
  if (turn.approval === 'running') return 'Sending the message';
  if (turn.retry === 'running') return 'Asking Corrigan Hire again';
  return currentStep(turn)?.label ?? 'Writing the answer';
}

/** What a screen reader hears once the assistant has finished or needs something. */
function resultOf(desk: Desk) {
  const turn = course(desk).at(-1);
  if (turn?.who !== 'assistant') return undefined;
  if (turn.stopped) return 'Stopped.';
  const parts = partsOf(turn);
  const waiting = parts[turn.part]?.type;
  const text = parts
    .slice(0, turn.part)
    .filter((part) => part.type === 'text')
    .at(-1);
  return [
    text?.text,
    waiting === 'question' && 'The assistant has a question.',
    waiting === 'approval' && `Your approval is needed: ${order.title}.`,
    parts[turn.part - 1]?.type === 'proposal' && 'Changes are ready for you to check.',
  ]
    .filter(Boolean)
    .join('\n\n');
}

function Requests({ desk, onAsk }: { desk: Desk; onAsk: (text: string) => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const asked = new Set(course(desk).flatMap((turn) => (turn.who === 'you' ? [turn.text] : [])));
  return (
    <Popover ref={panel} label="What it can do">
      <p>This example answers these requests.</p>
      {knownRequests.map(([id, text]) => (
        <Button
          key={id}
          onClick={() => {
            panel.current?.hidePopover();
            onAsk(text);
          }}
        >
          {text}
          {asked.has(text) && ' (asked)'}
        </Button>
      ))}
    </Popover>
  );
}

function messageOf(turn: PersonTurn | AssistantTurn, props: TalkProps): HistoryMessage {
  const { desk, change } = props;
  if (turn.who === 'assistant') {
    const content = <AssistantTurnView {...props} turn={turn} />;
    return { id: turn.id, sender: 'Assistant', plain: true, content };
  }
  const versions = siblings(desk, turn);
  return {
    // All versions share the place after the same turn, so the row stays while they change.
    id: `after-${turn.parent}`,
    sender: 'You',
    outgoing: true,
    plain: true,
    content: (
      <MessageRevision
        text={turn.text}
        version={versions.indexOf(turn) + 1}
        versionCount={versions.length}
        labels={{
          hint:
            'The conversation continues from here. The course so far stays available as a version, ' +
            'and the props list keeps its changes.',
        }}
        onRevise={(text) => change((current) => ask(current, text, turn.parent))}
        onVersionChange={(version) =>
          change((current) => ({
            ...stop(current),
            chosen: { ...current.chosen, [turn.parent]: versions[version - 1].id },
          }))
        }
      />
    ),
  };
}

export function Conversation(props: TalkProps) {
  const { desk, working, change } = props;
  const [fresh] = useState(() => desk.next === 1);
  function send(text: string) {
    change((current) => ({ ...ask(current, text), draft: '' }));
  }
  return (
    <>
      <MessageHistory
        label="Conversation about the props list"
        live="off"
        followSent
        initialFirstUnreadId={fresh ? 'a1' : undefined}
        unreadLabel={() => 'New answer'}
        messages={course(desk).map((turn) => messageOf(turn, props))}
      />
      <div className="salt-write">
        <AssistantActivity
          activity={activityOf(working)}
          result={working ? undefined : resultOf(desk)}
          onStop={
            working && isWorking(working) && working.approval !== 'running'
              ? () => change((current) => stop(current))
              : undefined
          }
        >
          <div className="salt-idle">
            <span>It can misread a note. Open the numbers to check.</span>
            <Requests desk={desk} onAsk={send} />
          </div>
        </AssistantActivity>
        <MessageComposer
          label="Message to the assistant"
          placeholder="Ask about the props list"
          attachments={false}
          draft={{ text: desk.draft, files: [] }}
          onChange={({ text }) => change((current) => ({ ...current, draft: text }))}
          onSend={({ text }) => send(text.trim())}
        />
      </div>
    </>
  );
}
