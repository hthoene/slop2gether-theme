'use client';

import { useId, useRef, type ReactNode } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { Notice } from './notice.js';
import { useTexts } from './language.js';

export const voiceRecorderTexts = {
  label: 'Voice message',
  startLabel: 'Record voice message',
  requestingLabel: 'Waiting for microphone',
  recordingLabel: 'Recording',
  stopLabel: 'Stop',
  processingLabel: 'Preparing preview',
  cancelLabel: 'Cancel',
  discardLabel: 'Discard',
  attachLabel: 'Attach to draft',
  errorLabel: 'Recording unavailable',
};

export type VoiceRecorderProps = Omit<ControlProps<'div'>, 'children' | 'onStart'> & {
  state: 'idle' | 'requesting' | 'recording' | 'processing' | 'preview';
  elapsed?: number;
  preview?: ReactNode;
  error?: string;
  onStart: () => void;
  onStop: () => void;
  onDiscard: () => void;
  onAttach: () => void;
  label?: string;
  startLabel?: string;
  requestingLabel?: string;
  recordingLabel?: string;
  stopLabel?: string;
  processingLabel?: string;
  cancelLabel?: string;
  discardLabel?: string;
  attachLabel?: string;
  errorLabel?: string;
  formatTime?: (seconds: number) => string;
};

function clock(seconds: number) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
}

export function VoiceRecorder({
  state,
  elapsed = 0,
  preview,
  error,
  onStart,
  onStop,
  onDiscard,
  onAttach,
  label,
  startLabel,
  requestingLabel,
  recordingLabel,
  stopLabel,
  processingLabel,
  cancelLabel,
  discardLabel,
  attachLabel,
  errorLabel,
  formatTime = clock,
  className,
  ...props
}: VoiceRecorderProps) {
  const texts = useTexts('VoiceRecorder', voiceRecorderTexts, {
    label,
    startLabel,
    requestingLabel,
    recordingLabel,
    stopLabel,
    processingLabel,
    cancelLabel,
    discardLabel,
    attachLabel,
    errorLabel,
  });
  const errorId = useId();
  const action = useRef<HTMLButtonElement>(null);
  const idle = state === 'idle';
  const ready = state === 'preview';
  const recording = state === 'recording';
  const busy = state === 'requesting' || state === 'processing';
  return (
    <div
      role="group"
      aria-label={texts.label}
      {...props}
      className={classes('s2g-voice-recorder', className)}
    >
      {error && (
        <Notice id={errorId} role="alert" variant="error" label={texts.errorLabel}>
          {error}
        </Notice>
      )}
      {ready && preview}
      <div data-controls="">
        <div data-progress="">
          <span role="status">
            {recording && texts.recordingLabel}
            {state === 'requesting' && texts.requestingLabel}
            {state === 'processing' && texts.processingLabel}
          </span>
          {recording && <bdi role="timer">{formatTime(elapsed)}</bdi>}
        </div>
        <div data-actions="">
          {!idle && (
            <Button
              onClick={() => {
                action.current?.focus();
                onDiscard();
              }}
            >
              {ready ? texts.discardLabel : texts.cancelLabel}
            </Button>
          )}
          <Button
            ref={action}
            variant={idle ? 'secondary' : 'primary'}
            aria-disabled={busy || undefined}
            aria-describedby={error ? errorId : undefined}
            onClick={idle ? onStart : ready ? onAttach : onStop}
          >
            {idle && (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <rect x="9" y="2" width="6" height="13" rx="3" />
                <path d="M5 11a7 7 0 0 0 14 0M12 18v4M9 22h6" />
              </svg>
            )}
            {idle ? texts.startLabel : ready ? texts.attachLabel : texts.stopLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
