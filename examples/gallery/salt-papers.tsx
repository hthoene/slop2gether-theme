import { useEffect, useRef } from 'react';
import { papers } from './salt-play';
import { approvalFields, type AssistantTurn } from './salt-script';
import type { Desk } from './salt-state';

export type Passage = { id: string; request: number };

/** Orders that were approved and sent, so that their result can be checked. */
function Sent({ turns }: { turns: AssistantTurn[] }) {
  if (!turns.length) return null;
  return (
    <section aria-labelledby="salt-sent">
      <h4 id="salt-sent">Sent messages</h4>
      {turns.map((turn) => {
        const [to, message] = approvalFields(turn);
        return (
          <div key={turn.id} className="salt-sent">
            <p>To {to.value}. Approved by you.</p>
            <p>{message.value}</p>
          </div>
        );
      })}
    </section>
  );
}

export function Papers({ desk, passage }: { desk: Desk; passage?: Passage }) {
  const page = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!passage) return;
    const line = page.current!.querySelector<HTMLElement>('[aria-current="true"]');
    line?.focus({ preventScroll: true });
    const pane = page.current!.parentElement!;
    if (!line) return;
    const offset = line.getBoundingClientRect().top - pane.getBoundingClientRect().top;
    pane.scrollTop += offset - (pane.clientHeight - line.offsetHeight) / 3;
  }, [passage]);
  const sent = desk.turns.filter(
    (turn): turn is AssistantTurn => turn.who === 'assistant' && turn.approval === 'done',
  );
  return (
    <div ref={page} className="salt-papers">
      <Sent turns={sent} />
      {papers.map(({ id, title, from, lines }) => (
        <section key={id} aria-labelledby={`salt-${id}`}>
          <h4 id={`salt-${id}`}>{title}</h4>
          <p>{from}</p>
          <dl>
            {lines.map((line) => (
              <div
                key={line.id}
                tabIndex={-1}
                aria-current={line.id === passage?.id ? 'true' : undefined}
              >
                <dt>{line.place}</dt>
                <dd>{line.text}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}
