'use client';

import { forwardRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';
import { useTexts } from './language.js';

export const miniPlayerTexts = {
  openLabel: 'Open full player',
  playLabel: 'Play',
  pauseLabel: 'Pause',
  control: (action: string, track: string) => `${action} ${track}`,
};

export type MiniPlayerProps = Omit<ControlProps<'div'>, 'children' | 'onPlay' | 'onPause'> & {
  track: string;
  subtitle?: string;
  artwork?: ReactNode;
  playing: boolean;
  progress?: number;
  onOpen: () => void;
  onPlay: () => void;
  onPause: () => void;
  openLabel?: string;
  playLabel?: string;
  pauseLabel?: string;
};

export const MiniPlayer = forwardRef<HTMLDivElement, MiniPlayerProps>(function MiniPlayer(
  {
    track,
    subtitle,
    artwork,
    playing,
    progress,
    onOpen,
    onPlay,
    onPause,
    openLabel,
    playLabel,
    pauseLabel,
    className,
    ...props
  },
  ref,
) {
  const texts = useTexts('MiniPlayer', miniPlayerTexts, { openLabel, playLabel, pauseLabel });
  const name = subtitle ? `${track}, ${subtitle}` : track;
  return (
    <div {...props} className={classes('s2g-mini-player', className)} ref={ref}>
      <button
        type="button"
        data-open=""
        aria-label={`${name}, ${texts.openLabel}`}
        onClick={onOpen}
      >
        {artwork && (
          <span data-artwork="" aria-hidden="true">
            {artwork}
          </span>
        )}
        <span data-details="">
          <strong>{track}</strong>
          {subtitle && <span>{subtitle}</span>}
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="m5 15 7-7 7 7" />
        </svg>
      </button>
      <button
        type="button"
        data-playback=""
        aria-label={texts.control(playing ? texts.pauseLabel : texts.playLabel, track)}
        onClick={playing ? onPause : onPlay}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
          <path d={playing ? 'M5 4h5v16H5zM14 4h5v16h-5z' : 'M6 3v18l15-9z'} />
        </svg>
      </button>
      {progress !== undefined && Number.isFinite(progress) && (
        <span data-progress="" aria-hidden="true">
          <span style={{ inlineSize: `${Math.min(1, Math.max(0, progress)) * 100}%` }} />
        </span>
      )}
    </div>
  );
});
