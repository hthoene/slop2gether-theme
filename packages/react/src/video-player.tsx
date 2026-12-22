'use client';

import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import {
  connectVideoPlayer,
  videoPlayerTexts as defaultTexts,
} from '@slop2gether/theme/components/video-player.mjs';
import { classes, type ControlProps } from './control.js';
import { textKey } from './text-key.js';
import { useLocale, useTexts } from './language.js';

export const videoPlayerTexts = defaultTexts;

export type VideoPlayerProps = Omit<
  ControlProps<'video'>,
  'aria-label' | 'autoPlay' | 'controls' | 'height' | 'width'
> & {
  label: string;
  width: number;
  height: number;
  silent?: boolean;
  labels?: Partial<typeof videoPlayerTexts>;
};

const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export const VideoPlayer = forwardRef<HTMLVideoElement, VideoPlayerProps>(function VideoPlayer(
  { label, silent, labels, className, style, preload = 'metadata', ...props },
  ref,
) {
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const texts = useTexts('VideoPlayer', videoPlayerTexts, labels);
  const lang = useLocale(props.lang);
  useImperativeHandle(ref, () => video.current!, []);
  useClientLayoutEffect(
    () => connectVideoPlayer(root.current!, { silent, labels: texts }),
    [silent, lang, textKey(texts)],
  );

  return (
    <div
      ref={root}
      role="group"
      aria-label={label}
      tabIndex={-1}
      className={classes('s2g-video-player', className)}
      style={style}
      lang={lang}
    >
      <video playsInline {...props} ref={video} aria-label={label} preload={preload} controls />
    </div>
  );
});
