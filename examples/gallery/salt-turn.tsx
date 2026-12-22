import {
  ActionApproval,
  AssistantAnswer,
  AssistantQuestion,
  AssistantSteps,
  ChangeProposal,
  SourceReference,
  type AssistantStep,
} from '@slop2gether/react';
import { sourceById, sources } from './salt-play';
import {
  approvalFields,
  order,
  partsOf,
  type AssistantTurn,
  type Part,
  type ScriptStep,
} from './salt-script';
import {
  decide,
  isWorking,
  restart,
  resume,
  setTurn,
  settle,
  shownChange,
  type Desk,
} from './salt-state';

export type TurnProps = {
  desk: Desk;
  turn: AssistantTurn;
  change: (next: (desk: Desk) => Desk) => void;
  onOpenSource: (id: string) => void;
};

function stepState(turn: AssistantTurn, step: ScriptStep, index: number, current: boolean) {
  if (step.id === 'stock' && turn.retry === 'running') return 'running';
  if (current && index > turn.progress) return 'waiting';
  if (current && index === turn.progress) return turn.stopped ? 'waiting' : 'running';
  return step.failure ? 'failed' : 'done';
}

function Steps({ part, turn, change, current }: TurnProps & { part: Part; current: boolean }) {
  if (part.type !== 'steps') return null;
  const steps = part.steps.map((step, index): AssistantStep => {
    const state = stepState(turn, step, index, current);
    const ended = state === 'done' || state === 'failed';
    return {
      id: step.id,
      label: step.label,
      state,
      input: step.input,
      result: ended ? step.result : undefined,
      summary: state === 'failed' ? step.failure : undefined,
    };
  });
  return (
    <AssistantSteps
      steps={steps}
      onRetry={() => change((desk) => setTurn(desk, turn, { retry: 'running' }))}
    />
  );
}

function Proposal({ part, desk, change, onOpenSource }: TurnProps & { part: Part }) {
  if (part.type !== 'proposal') return null;
  return (
    <ChangeProposal
      label={part.label}
      onDecide={(ids, decision) => change((current) => decide(current, ids, decision))}
      changes={part.changes.map((id) => {
        const { change: details, ...shown } = shownChange(desk, id);
        const source = details.source ? sourceById(details.source) : undefined;
        return {
          ...shown,
          reason: (
            <SourceReference
              source={source}
              number={part.changes.length > 1 ? part.changes.indexOf(id) + 1 : 1}
              openLabel="Show in the papers"
              onOpen={({ id }) => onOpenSource(id)}
            >
              {details.reason}
            </SourceReference>
          ),
        };
      })}
    />
  );
}

function Question({ turn, change }: TurnProps) {
  return (
    <AssistantQuestion
      question="Which glass is on the lantern now?"
      hint="A glass of the other colour would change the light in scene 4."
      choices={[
        { id: 'clear', label: 'Clear' },
        { id: 'amber', label: 'Amber' },
      ]}
      ownAnswer
      answer={turn.answer}
      onAnswer={(answer) => change((desk) => settle(desk, turn, { answer }))}
      onChangeAnswer={
        turn.approval === 'done' || turn.approval === 'running'
          ? undefined
          : () =>
              change((desk) =>
                setTurn(desk, turn, {
                  answer: undefined,
                  approval: undefined,
                  edited: undefined,
                  reason: undefined,
                  part: 2,
                  progress: 0,
                }),
              )
      }
    />
  );
}

function Approval({ turn, change }: TurnProps) {
  const orders = turn.script === 'glass';
  return (
    <ActionApproval
      title={orders ? order.title : 'Have the gramophone collected today'}
      fields={approvalFields(turn)}
      facts={
        orders
          ? [
              { id: 'cost', label: 'Cost', value: '£6.50, added to the hire bill' },
              { id: 'arrival', label: 'Arrives', value: 'Tomorrow, if sent by 17:00' },
            ]
          : [{ id: 'cost', label: 'Cost', value: 'No refund for the days left' }]
      }
      undo={{
        possible: false,
        text: orders
          ? 'Corrigan packs orders at once. You can’t take this back.'
          : 'This ends the hire. A new one costs £40.',
      }}
      approveLabel={orders ? 'Send order' : 'Book collection'}
      state={turn.approval ?? 'pending'}
      edited={turn.edited !== undefined}
      validate={({ message }): Record<string, string> =>
        message.trim() ? {} : { message: 'Write what you want to order.' }
      }
      onEdit={({ message }) => change((desk) => setTurn(desk, turn, { edited: message }))}
      onApprove={() => change((desk) => setTurn(desk, turn, { approval: 'running' }))}
      onDecline={(reason) =>
        change((desk) => settle(desk, turn, { approval: 'declined', reason: reason || undefined }))
      }
      reason={turn.reason}
      outcome={
        turn.approval === 'done'
          ? 'Filed under Papers. In this example the message never left your browser.'
          : undefined
      }
    />
  );
}

export function AssistantTurnView(props: TurnProps) {
  const { turn, change, onOpenSource } = props;
  const parts = partsOf(turn);
  const shown = parts.slice(0, turn.part + 1);
  const end = turn.stopped && {
    onContinue: () => change((desk) => resume(desk, turn.id)),
    // Starting again after an approved action could carry it out twice.
    onRetry: turn.approval === 'done' ? undefined : () => change((desk) => restart(desk, turn)),
    labels: {
      stopped: turn.stopped === 'person' ? 'You stopped here.' : 'Interrupted by the reload.',
    },
  };
  return (
    <div className="salt-turn">
      {shown.map((part, index) => {
        const current = index === turn.part;
        const key = `${index}-${part.type}`;
        if (part.type === 'steps') {
          return <Steps key={key} {...props} part={part} current={current} />;
        }
        if (part.type === 'text') {
          const state = !current ? 'done' : turn.stopped ? 'stopped' : 'writing';
          return (
            <AssistantAnswer
              key={key}
              text={current ? part.text.slice(0, turn.progress) : part.text}
              state={isWorking(turn) || !current || turn.stopped ? state : 'done'}
              sources={sources}
              onOpenSource={({ id }) => onOpenSource(id)}
              {...(current && end)}
            />
          );
        }
        if (part.type === 'question') return <Question key={key} {...props} />;
        if (part.type === 'approval') return <Approval key={key} {...props} />;
        // A proposal appears as a whole once its turn has come.
        return current ? null : <Proposal key={key} {...props} part={part} />;
      })}
      {end && shown.at(-1)?.type !== 'text' && <AssistantAnswer text="" state="stopped" {...end} />}
    </div>
  );
}
