'use client';

import { useEffect, useRef, useState } from 'react';
import { AudioWaveform } from './audio-waveform.js';
import { classes, type ControlProps } from './control.js';
import { IconButton } from './icon-button.js';
import { useTexts } from './language.js';

export const audioAttachmentTexts = {
  playLabel: (label: string) => `Play ${label}`,
  pauseLabel: (label: string) => `Pause ${label}`,
  seekLabel: (label: string) => `Position in ${label}`,
  errorLabel: 'Can’t play this audio. Try another file or format.',
};

export type AudioAttachmentProps = Omit<ControlProps<'div'>, 'children'> & {
  src: string;
  label: string;
  fallbackDuration?: number;
  amplitudes?: readonly number[];
  beforePlay?: (audio: HTMLAudioElement) => void;
  onDuration?: (duration: number) => void;
  playLabel?: string;
  pauseLabel?: string;
  seekLabel?: string;
  errorLabel?: string;
  formatTime?: (seconds: number) => string;
};

function clock(seconds: number) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
}

export function AudioAttachment(props: AudioAttachmentProps) {
  return <Player key={props.src} {...props} />;
}

function Player({
  src,
  label,
  fallbackDuration = 0,
  amplitudes,
  beforePlay,
  onDuration,
  playLabel,
  pauseLabel,
  seekLabel,
  errorLabel,
  formatTime = clock,
  className,
  ...props
}: AudioAttachmentProps) {
  const texts = useTexts('AudioAttachment', audioAttachmentTexts, { errorLabel });

  const ref = useRef<HTMLAudioElement>(null);
  const [duration, setDuration] = useState(0);
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(false);
  const seek = seekLabel ?? texts.seekLabel(label);
  const toggleLabel = playing
    ? (pauseLabel ?? texts.pauseLabel(label))
    : (playLabel ?? texts.playLabel(label));
  const [failed, setFailed] = useState(!src);

  useEffect(() => {
    const media = ref.current!;
    return () => media.pause();
  }, []);

  function toggle() {
    const media = ref.current!;
    if (!media.paused) return media.pause();
    beforePlay?.(media);
    media.play().catch((error: unknown) => {
      if (!(error instanceof DOMException && error.name === 'AbortError')) setFailed(true);
    });
  }

  return (
    <div
      role="group"
      aria-label={label}
      {...props}
      className={classes('s2g-audio-attachment', className)}
    >
      <audio
        ref={ref}
        src={src || undefined}
        preload="metadata"
        onDurationChange={({ currentTarget }) => {
          const seconds = currentTarget.duration;
          if (!Number.isFinite(seconds) || seconds <= 0) return;
          setDuration(seconds);
          onDuration?.(seconds);
        }}
        onTimeUpdate={({ currentTarget }) => setPosition(currentTarget.currentTime)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setFailed(true)}
      />
      <strong>
        <bdi>{label}</bdi>
      </strong>
      {failed ? (
        <span role="status">{texts.errorLabel}</span>
      ) : (
        <div>
          <IconButton label={toggleLabel} onClick={toggle}>
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d={playing ? 'M5 4h5v16H5zM14 4h5v16h-5z' : 'M6 3v18l15-9z'} />
            </svg>
          </IconButton>
          <AudioWaveform
            label={seek}
            aria-label={seek}
            duration={duration || fallbackDuration}
            value={position}
            amplitudes={amplitudes}
            formatTime={formatTime}
            onChange={({ currentTarget }) => {
              ref.current!.currentTime = currentTarget.valueAsNumber;
              setPosition(currentTarget.valueAsNumber);
            }}
          />
        </div>
      )}
    </div>
  );
}
