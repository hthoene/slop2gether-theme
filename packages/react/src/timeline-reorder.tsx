'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { ActionMenu } from './action-menu.js';
import type { TimelineTrack } from './multitrack-timeline.js';
import { useTexts } from './language.js';

export const timelineReorderTexts = {
  select: 'Select',
  move: (count: number) => (count > 1 ? `Move ${count} clips` : 'Move clip'),
  before: 'Before',
  beforeClip: (before: string, clip: string) => `${before} ${clip}`,
  end: 'At end',
};

type Cut = { time: number; index: number };

function destinations({ clips, reorder }: TimelineTrack) {
  const selected = new Set(reorder?.selectedIds);
  const remaining = clips.filter(({ id }) => !selected.has(id));
  const moving = clips.filter(({ id }) => selected.has(id));
  const first = clips.indexOf(moving[0]);
  const contiguous = moving.every((clip, i) => clips[first + i] === clip);

  function move(index: number) {
    if (!moving.length || (contiguous && index === first)) return;
    const order = [...remaining];
    order.splice(index, 0, ...moving);
    reorder?.onMove(order.map(({ id }) => id));
  }

  return { selected, remaining, moving, move, current: contiguous ? first : -1 };
}

export function ClipMenus({ track }: { track: TimelineTrack }) {
  const { clips, reorder } = track;
  const labels = useTexts('TimelineReorder', timelineReorderTexts, reorder?.labels);
  if (!reorder || !clips.length) return null;
  const { selected, remaining, moving, current, move } = destinations(track);
  const { selectedIds, onSelectionChange } = reorder;
  const count = moving.length;
  const choices = clips.map(({ id, label }, i) => ({
    value: id,
    label: `${i + 1} · ${label}`,
    checked: selected.has(id),
  }));
  const targets = choices
    .filter((item) => !item.checked)
    .map((item) => labels.beforeClip(labels.before, item.label));
  targets.push(labels.end);
  return (
    <div data-reorder="" role="group" aria-label={track.label}>
      <ActionMenu
        label={`${track.label} · ${labels.select}`}
        items={choices}
        onAction={(id) =>
          onSelectionChange(
            selected.has(id) ? selectedIds.filter((key) => key !== id) : [...selectedIds, id],
          )
        }
      />
      <ActionMenu
        label={labels.move(count)}
        disabled={!count || !remaining.length}
        items={targets.map((label, index) => ({
          label,
          value: String(index),
          disabled: index === current,
        }))}
        onAction={(value) => move(Number(value))}
      />
    </div>
  );
}

type Drag = { x: number; pointer: number; active: boolean };

export function useClipMove(
  track: TimelineTrack,
  { offset, limit, size }: { offset: number; limit: number; size: number },
  seek: (time: number) => void,
) {
  const drag = useRef<Drag | null>(null);
  const [target, setTarget] = useState<Cut>();
  const { selected, current, move } = destinations(track);
  const enabled = !!track.reorder;

  function cancel() {
    drag.current = null;
    setTarget(undefined);
  }

  useEffect(() => {
    if (!enabled) return;
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape' && drag.current) cancel();
    }
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [enabled]);

  function locate(event: PointerEvent<HTMLSpanElement>, finish: boolean) {
    const start = drag.current;
    if (!start || start.pointer !== event.pointerId) return;
    const rect = event.currentTarget.parentElement!.getBoundingClientRect();
    const time = offset + ((event.clientX - rect.left) * size) / rect.width;
    if (Math.abs(event.clientX - start.x) >= 5) start.active = true;
    if (!start.active) {
      if (finish) seek(Math.round(Math.max(offset, Math.min(time, limit))));
      return;
    }
    let nearest: Cut | undefined;
    let index = 0;
    if (event.clientY >= rect.top && event.clientY <= rect.bottom) {
      const cuts = track.clips.map((clip) => clip.start);
      cuts.push(track.clips.at(-1)!.end);
      for (const [i, cut] of cuts.entries()) {
        if (i && !selected.has(track.clips[i - 1].id)) index++;
        if (cut < offset || cut > limit) continue;
        if (!nearest || Math.abs(time - cut) < Math.abs(time - nearest.time)) {
          nearest = { time: cut, index };
        }
      }
    }
    if (nearest?.index === current) nearest = undefined;
    if (!finish) setTarget(nearest);
    else if (nearest) move(nearest.index);
  }

  function handlers(id: string) {
    if (!selected.has(id)) return;
    return {
      'data-movable': '',
      onPointerDown(event: PointerEvent<HTMLSpanElement>) {
        if (!event.isPrimary || event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { x: event.clientX, pointer: event.pointerId, active: false };
      },
      onPointerMove: (event: PointerEvent<HTMLSpanElement>) => locate(event, false),
      onPointerUp: (event: PointerEvent<HTMLSpanElement>) => {
        if (event.pointerId !== drag.current?.pointer) return;
        locate(event, true);
        cancel();
      },
      onLostPointerCapture: cancel,
    };
  }

  return { handlers, target };
}
