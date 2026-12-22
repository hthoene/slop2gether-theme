'use client';

import { forwardRef, useRef } from 'react';
import { classes, type ControlProps } from './control.js';
import { MiniPlayer, type MiniPlayerProps } from './mini-player.js';
import { ReorderableList, type ReorderableListProps } from './reorderable-list.js';
import { useTexts } from './language.js';

export type PlaybackQueueItem = {
  id: string;
  label: string;
  subtitle?: string;
};

export const playbackQueueTexts = {
  current: 'Now playing',
  upcoming: 'Up next',
  empty: 'No more tracks in the queue.',
  play: (name: string) => `Play ${name}`,
  remove: (name: string) => `Remove ${name} from queue`,
};

export type PlaybackQueueProps = Omit<ControlProps<'section'>, 'children'> &
  Pick<ReorderableListProps, 'moveLabel' | 'moveMessage'> & {
    'aria-label': string;
    current: MiniPlayerProps;
    upcoming: readonly PlaybackQueueItem[];
    onPlayTrack: (id: string) => void;
    onRemove: (id: string) => void;
    onReorder: (items: PlaybackQueueItem[]) => void;
    labels?: Partial<typeof playbackQueueTexts>;
  };

export const PlaybackQueue = forwardRef<HTMLElement, PlaybackQueueProps>(function PlaybackQueue(
  {
    current,
    upcoming,
    onPlayTrack,
    onRemove,
    onReorder,
    labels,
    moveLabel,
    moveMessage,
    className,
    ...props
  },
  ref,
) {
  const text = useTexts('PlaybackQueue', playbackQueueTexts, labels);
  const player = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const tracks = new Map(upcoming.map((track) => [track.id, track]));
  const items = upcoming.map(({ id, label, subtitle }) => ({
    id,
    label: subtitle ? `${label}, ${subtitle}` : label,
  }));

  function activate(index: number, play: boolean) {
    const id = upcoming[index].id;
    const rows = list.current?.children;
    const neighbor = rows?.[index + 1] ?? rows?.[index - 1];
    const playback = player.current?.querySelector<HTMLButtonElement>('[data-playback]');
    const remove = neighbor?.querySelector<HTMLButtonElement>('[data-remove]');
    (play ? playback : (remove ?? playback))?.focus();
    if (play) onPlayTrack(id);
    else onRemove(id);
  }

  return (
    <section {...props} className={classes('s2g-playback-queue', className)} ref={ref}>
      <strong>{text.current}</strong>
      <MiniPlayer {...current} ref={player} />
      <strong>{text.upcoming}</strong>
      <ReorderableList
        ref={list}
        aria-label={text.upcoming}
        items={items}
        moveLabel={moveLabel}
        moveMessage={moveMessage}
        onReorder={(order) => onReorder(order.map(({ id }) => tracks.get(id)!))}
        renderLabel={({ label }, index) => (
          <>
            <button
              type="button"
              data-track=""
              aria-label={text.play(label)}
              onClick={() => activate(index, true)}
            >
              <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor">
                <path d="M4 2v12l10-6z" />
              </svg>
              <span>
                {upcoming[index].label}
                {upcoming[index].subtitle && <small>{upcoming[index].subtitle}</small>}
              </span>
            </button>
            <button
              type="button"
              data-remove=""
              aria-label={text.remove(label)}
              onClick={() => activate(index, false)}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              >
                <path d="m3 3 10 10M13 3 3 13" />
              </svg>
            </button>
          </>
        )}
      />
      {!upcoming.length && <span role="status">{text.empty}</span>}
    </section>
  );
});
