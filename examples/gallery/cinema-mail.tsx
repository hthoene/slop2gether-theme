import { useLayoutEffect, useRef } from 'react';
import { Button, Checkbox, SwipeRow, Typography } from '@slop2gether/react';

export type Message = {
  id: string;
  sender: string;
  time: string;
  subject: string;
  body: string;
  archived: boolean;
  unread: boolean;
  draft: string;
  replies: string[];
};

export const mail: Message[] = [
  [
    'print',
    'Nora Bell',
    '16:42',
    'Reel three is on its way',
    'The courier has the missing reel of Salt Flats. ' +
      'Can you meet him at the stage door at five? The black tin goes straight up to the booth.',
  ],
  [
    'piano',
    'Ivo Hart',
    '16:08',
    'Piano for the silent short',
    'Could we roll the upright closer to the screen? I need to see the last cue before the train leaves the station.',
  ],
  [
    'seats',
    'Box office',
    '15:20',
    'Two seats for the pianist',
    'I put two tickets aside for Ivo’s family in row C. They can collect them at the window from six.',
  ],
  [
    'changeover',
    'June Talbot',
    '13:35',
    'Tonight’s changeover',
    'Look for a white circle in the top right of the frame. ' +
      'The first cue on reel two is faint, so keep an eye on the counter.',
  ],
  [
    'posters',
    'Kit Moreno',
    '11:04',
    'Window cards are dry',
    'The blue ink took all morning to set. ' +
      'I left six prints by the ticket rolls and one at the café across the street.',
  ],
  [
    'delivery',
    'Lena Wu',
    '09:18',
    'Salt Flats print delivery',
    'Four tins arrived at the cinema. Reel three is missing. Nora is checking the depot for us.',
  ],
].map(([id, sender, time, subject, body], index) => ({
  id,
  sender,
  time,
  subject,
  body,
  archived: id === 'delivery',
  unread: index < 2,
  draft: '',
  replies: [],
}));

type RowProps = {
  message: Message;
  drafts: boolean;
  selecting: boolean;
  checked: boolean;
  select: () => void;
  moved: boolean;
  open: boolean;
  toggle: (next: boolean) => void;
  read: () => void;
  move: () => void;
};

function Summary({ message, drafts }: Pick<RowProps, 'message' | 'drafts'>) {
  const { sender, time, subject, draft, unread, body } = message;
  return (
    <span className="cinema-summary">
      <span style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--s2g-space-2)' }}>
        <span
          style={{
            flex: 1,
            fontWeight: unread ? 'var(--s2g-weight-bold)' : 'var(--s2g-weight-medium)',
          }}
        >
          {unread && (
            <span aria-label="Unread" role="img">
              ●{' '}
            </span>
          )}
          {drafts && 'To '}
          {sender}
        </span>
        <time>{time}</time>
      </span>
      <span>{subject}</span>
      <span>
        {draft && <strong>Draft · </strong>}
        {draft || body}
      </span>
    </span>
  );
}

export function MessageRow(props: RowProps) {
  const { message, drafts, moved, open, toggle, move, read, selecting, checked, select } = props;
  const { archived, subject } = message;
  const row = useRef<HTMLLIElement>(null);
  const start = useRef({ x: 0, y: 0 });
  const restore = useRef(false);
  useLayoutEffect(() => {
    if (restore.current) {
      const target = moved ? 'button' : selecting ? 'input' : '[aria-expanded]';
      row.current?.querySelector<HTMLElement>(target)?.focus({ preventScroll: true });
    }
    restore.current = false;
  }, [moved, selecting]);

  function relocate() {
    restore.current = true;
    move();
  }

  const summary = <Summary message={message} drafts={drafts} />;
  const reader = (
    <button type="button" className="cinema-read" onClick={read}>
      {summary}
    </button>
  );
  if (drafts) {
    return <li className="cinema-draft">{reader}</li>;
  }
  if (moved) {
    return (
      <li ref={row} className="s2g-swipe-row">
        <div className="s2g-swipe-row-track">
          <div>
            {subject}
            <Typography variant="caption" role="status">
              {archived ? 'Archived' : 'Moved to Inbox'}
            </Typography>
          </div>
          <Button aria-label={`Undo move of ${subject}`} onClick={relocate}>
            Undo
          </Button>
        </div>
      </li>
    );
  }
  const action = archived ? 'Restore' : 'Archive';
  return (
    <SwipeRow
      ref={row}
      actionsLabel={`Actions for ${subject}`}
      open={open}
      data-selecting={selecting || undefined}
      onOpenChange={(next) => {
        if (!selecting) toggle(next);
      }}
      actions={
        <Button variant="primary" aria-label={`${action} ${subject}`} onClick={relocate}>
          {action}
        </Button>
      }
      onPointerDownCapture={({ clientX: x, clientY: y }) => {
        start.current = { x, y };
      }}
      onClick={(event) => {
        // SwipeRow captures the pointer on its track. Forward taps only, never the click after a drag.
        if (!(event.target instanceof Element) || event.target.closest('button, input')) return;
        const distance = Math.hypot(
          event.clientX - start.current.x,
          event.clientY - start.current.y,
        );
        if (distance > 10 && event.detail) {
          event.preventDefault();
          return;
        }
        if (event.target.closest('label')) return;
        row.current?.querySelector<HTMLElement>(selecting ? 'input' : '.cinema-read')?.click();
      }}
    >
      <label className="cinema-select" onPointerDown={(event) => event.stopPropagation()}>
        <Checkbox
          aria-label={`Select ${subject}`}
          aria-description={[message.sender, message.unread && 'Unread', message.draft && 'Draft']
            .filter(Boolean)
            .join(' · ')}
          checked={checked}
          onChange={select}
        />
        {selecting && summary}
      </label>
      {!selecting && reader}
    </SwipeRow>
  );
}

export const mailStyles = `
  .cinema-mail {
    --s2g-control-height: 2.75rem;
    --s2g-mobile-navigation-height: clamp(20rem, 76dvh, 39rem);
    max-inline-size: 25rem;
    margin-inline: auto;
    border: var(--s2g-border-width) solid var(--s2g-border);
    border-radius: var(--s2g-radius-lg);
    overflow: clip;

    & .s2g-mobile-app-bar, & .s2g-mobile-navigation-body { container-type: inline-size; }

    @container (width < 19rem) {
      & .s2g-segmented-control {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @container (width < 17rem) {
      & .s2g-selection-actions {
        --s2g-selection-actions-gap: var(--s2g-space-1);
        font-size: var(--s2g-font-size-sm);

        & button { padding-inline: var(--s2g-space-2); }
      }
    }

    & .s2g-mobile-app-bar:has(.s2g-selection-actions, .cinema-undo) {
      & .s2g-mobile-app-bar-title { display: none; }
      & .s2g-mobile-app-bar-actions { flex: 1; max-inline-size: 100%; }
      & .s2g-selection-actions ~ button { display: none; }
    }

    & .s2g-selection-actions, & .cinema-undo {
      display: flex;
      flex: 1;
      align-items: center;
      justify-content: space-between;
      padding: 0 var(--s2g-space-2);
      border: 0;
      background: none;
    }

    & .s2g-swipe-list { margin-block-start: var(--s2g-space-2); }

    & .s2g-swipe-row-content, & .cinema-select {
      display: flex;
      align-items: center;
    }

    & .cinema-select {
      cursor: pointer;
      min-block-size: var(--s2g-control-height);
    }

    & .cinema-select input {
      margin-inline: var(--s2g-space-3);
    }

    & [data-selecting] {
      & .cinema-select { inline-size: 100%; padding-inline-end: var(--s2g-space-3); }
      & .s2g-swipe-row-controls { display: none; }
      &:has(input:checked) { background: var(--s2g-accent-soft); }
    }

    @container (width < 20rem) {
      & .s2g-swipe-row-track:has([aria-expanded="true"]) {
        & time, & .cinema-select { display: none; }
        & .s2g-swipe-row-actions button { padding-inline: var(--s2g-space-2); }
      }
    }

    & .s2g-segmented-control > label {
      padding-inline: var(--s2g-space-1);
    }

    & .s2g-swipe-row-track { min-block-size: calc(3 * 1.5em + var(--s2g-space-2)); }

    & .cinema-draft {
      padding-block: var(--s2g-space-3);
      border-block-end: var(--s2g-border-width) solid var(--s2g-border);
    }

    & .cinema-read {
      min-inline-size: 0;
      inline-size: 100%;
      padding: 0;
      border: 0;
      color: inherit;
      background: none;
      text-align: start;
      font: inherit;
      cursor: pointer;
      &:focus-visible { outline: var(--s2g-focus-width) solid var(--s2g-accent-text); }
    }

    & .cinema-summary {
      display: grid;
      min-inline-size: 0;
      inline-size: 100%;
      gap: var(--s2g-space-1);

      & span, & time {
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }

      & time, & > span:last-child {
        color: var(--s2g-text-secondary);
        font-size: var(--s2g-font-size-sm);
      }

      & time { flex: none; }
      & strong { color: var(--s2g-accent-text); }
      & [role="img"] { font-size: var(--s2g-font-size-sm); }
    }

    & .s2g-swipe-row-track:has(.cinema-read) {
      cursor: pointer;

      /* Leave the entire summary available to SwipeRow's gesture handler. */
      & .cinema-read { pointer-events: none; }
      & [aria-expanded="false"] + .s2g-swipe-row-actions { display: none; }
    }

    @media (prefers-reduced-motion: no-preference) {
      & .s2g-swipe-row {
        transition: background-color var(--s2g-motion-duration-fast) var(--s2g-motion-easing);
      }
    }

    @media (hover: hover) {
      & .s2g-swipe-row-track:hover .cinema-summary, & .cinema-draft:hover {
        color: var(--s2g-accent-text);
        text-decoration: underline;
      }
    }
  }
`;
