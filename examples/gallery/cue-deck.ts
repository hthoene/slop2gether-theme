import { useEffect, useRef, useState } from 'react';
import { type PlaybackQueueItem } from '@slop2gether/react';
import { sceneLength, scenes, useScore } from './night-tram';
import { tramPeaks } from './tram-peaks';

export type Recording = PlaybackQueueItem & {
  source: string;
  file?: File;
  start: number;
  duration: number;
};

export function clock(seconds: number) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
}

export const samples: Recording[] = scenes.map((label, index) => ({
  id: label,
  label,
  subtitle: 'Night Tram · ' + clock(sceneLength),
  source: 'last-car.mp3',
  start: index * sceneLength,
  duration: sceneLength,
}));

function peaks(buffer: AudioBuffer) {
  const values = Array<number>(80).fill(0);
  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < data.length; i++) {
      const bucket = Math.floor((i * values.length) / data.length);
      values[bucket] = Math.max(values[bucket], Math.abs(data[i]));
    }
  }
  const maximum = Math.max(...values);
  return maximum ? values.map((value) => value / maximum) : values;
}

export function useAmplitudes(track: Recording, visible: boolean) {
  const cache = useRef(new WeakMap<File, number[]>());
  const pending = useRef(Promise.resolve());
  const [result, setResult] = useState<{ file: File; values: number[] }>();
  const { file, duration } = track;
  useEffect(() => {
    // Decoding needs the entire recording, even when the compressed file is small.
    if (!visible || !file || file.size > 12 * 1024 ** 2 || duration > 180) return;
    let active = true;
    // Finish any uninterruptible decode before starting another.
    pending.current = pending.current.then(async () => {
      if (!active) return;
      let values = cache.current.get(file);
      if (!values) {
        try {
          const data = await file.arrayBuffer();
          if (!active) return;
          const context = new OfflineAudioContext(1, 1, 12000);
          values = peaks(await context.decodeAudioData(data));
          cache.current.set(file, values);
        } catch {
          return;
        }
      }
      if (active) setResult({ file, values });
    });
    return () => {
      active = false;
    };
  }, [file, duration, visible]);
  if (!file) return tramPeaks[samples.indexOf(track)];
  return result?.file === file ? result.values : undefined;
}

function readDuration(source: string, signal: AbortSignal) {
  return new Promise<number>((resolve) => {
    const probe = new Audio();
    function finish() {
      const duration = probe.duration;
      signal.removeEventListener('abort', finish);
      probe.onloadedmetadata = probe.onerror = null;
      probe.removeAttribute('src');
      probe.load();
      resolve(Number.isFinite(duration) && duration > 0 ? duration : 0);
    }
    signal.addEventListener('abort', finish);
    probe.onloadedmetadata = probe.onerror = finish;
    probe.preload = 'metadata';
    probe.src = source;
  });
}

export function useRecordings() {
  const [files, setFiles] = useState<Recording[]>([]);
  const [opening, setOpening] = useState(false);
  const [skipped, setSkipped] = useState<string[]>([]);
  const urls = useRef(new Set<string>());
  const pending = useRef<AbortController | null>(null);

  useEffect(() => {
    const sources = urls.current;
    return () => {
      pending.current?.abort();
      sources.forEach((source) => URL.revokeObjectURL(source));
      sources.clear();
    };
  }, []);

  async function open(selection: File[]) {
    const request = new AbortController();
    pending.current = request;
    setOpening(true);
    setSkipped([]);
    const added: Recording[] = [];
    const errors: string[] = [];
    for (const file of selection) {
      const source = URL.createObjectURL(file);
      urls.current.add(source);
      const duration =
        file.type && !file.type.startsWith('audio/')
          ? 0
          : await readDuration(source, request.signal);
      if (request.signal.aborted) return;
      if (!duration) {
        errors.push(file.name);
        URL.revokeObjectURL(source);
        urls.current.delete(source);
        continue;
      }
      const number = files.length + added.length + 1;
      added.push({
        id: source,
        file,
        source,
        label: file.name,
        start: 0,
        duration,
        subtitle: `Take ${number} · ${clock(duration)}`,
      });
    }
    setFiles([...added, ...files]);
    setSkipped(errors);
    setOpening(false);
  }

  return { files, opening, skipped, open };
}

export function useDeck(files: Recording[]) {
  const [current, setCurrent] = useState(samples[0]);
  const [queue, setQueue] = useState<PlaybackQueueItem[]>(samples.slice(1));
  const { start, duration } = current;
  const { media, playing, position, failed, seek, play, pause } = useScore({
    end: samples.includes(current) ? start + duration : undefined,
    onEnd() {
      if (queue.length) select(queue[0].id);
      else {
        pause();
        seek(start);
      }
    },
  });
  const elapsed = Math.max(0, Math.min(duration, position - start));

  function select(id: string) {
    const track = [...files, ...samples].find((item) => item.id === id)!;
    setCurrent(track);
    remove(id);
    play(track.start, track.source);
  }

  function remove(id: string) {
    setQueue(queue.filter((entry) => entry.id !== id));
  }

  function resume() {
    play(failed || elapsed === duration ? start : undefined, current.source);
  }

  return {
    media,
    current,
    playing,
    elapsed,
    failed,
    pause,
    resume,
    select,
    seek: (seconds: number) => seek(start + seconds),
    queue,
    setQueue,
    remove,
  };
}
