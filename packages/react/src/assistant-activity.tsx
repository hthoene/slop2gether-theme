'use client';

import { forwardRef, useEffect, useRef, useState, type ReactNode } from 'react';
import { answerPlainText, assistantAnswerTexts } from './assistant-answer.js';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { FocusArea } from './focus-area.js';
import { useTexts } from './language.js';

export const assistantActivityTexts = {
  stop: 'Stop',
};

export type AssistantActivityProps = Omit<ControlProps<'div'>, 'children'> & {
  /** What the assistant is doing right now. Leave out while it waits for the person. */
  activity?: string;
  onStop?: () => void;
  /** Read out once when the activity ends. Markdown such as the finished answer is allowed. */
  result?: string;
  /** Shown while the assistant waits, for example how to check its answers. */
  children?: ReactNode;
  stopLabel?: string;
};

function useAnnouncement(activity?: string, result?: string) {
  const answer = useTexts('AssistantAnswer', assistantAnswerTexts);
  const [message, setMessage] = useState('');
  const previous = useRef(activity);
  useEffect(() => {
    if (previous.current === activity) return;
    previous.current = activity;
    setMessage(activity ?? (result ? answerPlainText(result, answer) : ''));
  }, [activity, result, answer]);
  useEffect(() => {
    if (activity || !message) return;
    // The answer is also in the conversation. Do not leave a second copy to read through.
    const timer = setTimeout(() => setMessage(''), 5000);
    return () => clearTimeout(timer);
  }, [activity, message]);
  return message;
}

/** Keep this mounted beside the composer. It is the only part that speaks during an answer. */
export const AssistantActivity = forwardRef<HTMLDivElement, AssistantActivityProps>(
  function AssistantActivity(
    { activity, onStop, result, children, stopLabel, className, ...props },
    ref,
  ) {
    const texts = useTexts('AssistantActivity', assistantActivityTexts, { stop: stopLabel });
    const message = useAnnouncement(activity, result);
    return (
      <div
        {...props}
        ref={ref}
        tabIndex={-1}
        data-focus-home=""
        data-active={activity !== undefined || undefined}
        className={classes('s2g-assistant-activity', className)}
      >
        {activity === undefined ? <FocusArea>{children}</FocusArea> : <div>{activity}</div>}
        {activity !== undefined && onStop && (
          <FocusArea>
            <Button onClick={onStop}>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M4 4h8v8H4z" fill="currentColor" />
              </svg>
              {texts.stop}
            </Button>
          </FocusArea>
        )}
        <span role="status">{message}</span>
      </div>
    );
  },
);
