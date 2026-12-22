import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { EditHistory } from '@slop2gether/react';
import { frameRate, initialClips, sequence, type Clip } from './editing-clips';

type Snapshot = {
  clips: Clip[];
  position: number;
  selected: string[];
  pending?: Clip[];
  insertIds?: string[];
  range: { start: number; end: number };
};

export function moveClips(base: Snapshot, order: string[]): Snapshot {
  const byId = new Map(base.clips.map((clip) => [clip.id, clip]));
  const clips = order.map((id) => byId.get(id)!);
  const current = sequence(base.clips).items.find((item) => base.position < item.end)!;
  const moved = sequence(clips).items.find((item) => item.id === current.id)!;
  return { ...base, clips, position: moved.start + (base.position - current.start) };
}

export function removeClips({ clips, position, selected, range }: Snapshot): Snapshot {
  const { items } = sequence(clips);
  const removed = items.filter((clip) => selected.includes(clip.id));
  const kept = clips.filter((clip) => !selected.includes(clip.id));
  const next = sequence(kept);
  if (!kept.length) return { clips: [], selected: [], position: 0, range: { start: 0, end: 0 } };

  function shift(frame: number) {
    return removed.reduce(
      (result, clip) => result - Math.max(0, Math.min(frame, clip.end) - clip.start),
      frame,
    );
  }

  const time = Math.min(shift(position), next.duration - 1);
  const start = shift(range.start);
  const end = shift(range.end);
  return {
    clips: kept,
    position: time,
    selected: [next.items.find((clip) => time < clip.end)!.id],
    range: start < end ? { start, end } : { start: 0, end: next.duration },
  };
}

const { items } = sequence(initialClips);
const initial: Snapshot = {
  clips: initialClips.map((clip, index) => {
    if (index === 0) {
      return {
        ...clip,
        markers: [{ id: 'title', label: 'Title clears', position: 4 * frameRate }],
      };
    }
    if (index === 1 || index === 2) {
      const text = index === 1 ? 'I carve away the sky first.' : 'Just one cut for the beak.';
      return {
        ...clip,
        captions: [{ id: 'cue-' + index, start: frameRate, end: 4 * frameRate, text }],
      };
    }
    if (index === 3) {
      return { ...clip, markers: [{ id: 'portrait', label: 'Cut to Idris', position: 0 }] };
    }
    return clip;
  }),
  position: items[2].start + frameRate,
  selected: [items[2].id],
  range: { start: items[1].start, end: items[2].end },
};

type Step = { id: string; label: string; before: Snapshot; after: Snapshot };
const opening: Step = { id: '0', label: 'Open trailer', before: initial, after: initial };

export function useClipHistory(pause: () => void) {
  const panel = useRef<HTMLDivElement>(null);
  const [present, setPresent] = useState(initial);
  const [history, setHistory] = useState({ steps: [opening], index: 0 });
  const { steps, index } = history;
  const group = useRef<{ kind: string; before: Snapshot; history: typeof history } | null>(null);

  function finish() {
    group.current = null;
  }

  function finishAdjustment() {
    if (
      group.current?.kind === 'trim' ||
      group.current?.kind === 'zoom' ||
      group.current?.kind === 'focus'
    )
      finish();
  }

  function record(
    label: string,
    change: (base: Snapshot) => Snapshot,
    kind?: 'trim' | 'title' | 'caption' | 'zoom' | 'focus',
  ) {
    pause();
    if (!kind || group.current?.kind !== kind) finish();
    if (kind) group.current ??= { kind, before: present, history };
    const base = group.current?.history ?? history;
    const before = group.current?.before ?? present;
    const after = change(before);
    if (
      kind &&
      after.clips.every((clip, i) => {
        const original = before.clips[i];
        if (kind === 'focus') {
          return clip.focus.x === original.focus.x && clip.focus.y === original.focus.y;
        }
        if (kind === 'zoom') {
          const { base, keyframes } = clip.scale;
          return (
            base === original.scale.base &&
            keyframes.length === original.scale.keyframes.length &&
            keyframes.every((point, j) => point.value === original.scale.keyframes[j].value)
          );
        }
        if (kind === 'caption') {
          return clip.captions.every((cue, j) => cue.text === original.captions[j].text);
        }
        return clip.title === original.title && clip.frames === original.frames;
      })
    ) {
      setHistory(base);
      setPresent(before);
      return;
    }
    const next = base.index + 1;
    const step = { id: String(next), label, before, after };
    setHistory({ steps: [...base.steps.slice(0, next), step], index: next });
    setPresent(after);
  }

  function restore(target: number) {
    if (!steps[target] || target === index) return;
    finish();
    pause();
    setHistory({ steps, index: target });
    setPresent(target < index ? steps[target + 1].before : steps[target].after);
  }

  function shortcut(event: KeyboardEvent<HTMLDivElement>) {
    if (event.defaultPrevented || event.altKey || !(event.ctrlKey || event.metaKey)) return;
    const target = event.target as HTMLElement;
    if (
      target.closest('textarea, input[type="search"], .s2g-timecode-field input, .cut-marker input')
    )
      return;
    const key = event.key.toLowerCase();
    if (key !== 'z' && !(event.ctrlKey && !event.shiftKey && key === 'y')) return;
    event.preventDefault();
    restore(index + (event.shiftKey || key === 'y' ? 1 : -1));
  }

  useLayoutEffect(() => {
    const current = panel.current?.querySelector<HTMLElement>('[aria-current="step"]');
    const list = current?.closest('ol');
    if (!current || !list) return;
    const reveal = () => {
      const row = current.getBoundingClientRect();
      const area = list.getBoundingClientRect();
      if (row.bottom > area.bottom) list.scrollTop += row.bottom - area.bottom;
      if (row.top < area.top) list.scrollTop += row.top - area.top;
    };
    reveal();
    const observer = new ResizeObserver(reveal);
    observer.observe(list);
    return () => observer.disconnect();
  }, [index]);

  const controls = (
    <EditHistory
      ref={panel}
      aria-label="Ink on Water history"
      steps={steps}
      currentId={steps[index].id}
      onChange={(id) => restore(Number(id))}
    />
  );
  return {
    present,
    setPresent,
    record,
    controls,
    focusUndo: () => panel.current?.querySelector('button')?.focus(),
    events: {
      onKeyDown: shortcut,
      onClick: finishAdjustment,
      onBlur: finish,
      onKeyUp: finishAdjustment,
      onPointerUp: finishAdjustment,
      onLostPointerCapture: finishAdjustment,
    },
  };
}
