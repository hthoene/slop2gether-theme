import { useEffect, useState } from 'react';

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

const cache = new WeakMap<File, number[]>();
let pending = Promise.resolve();

export function useFilePeaks(file: File | undefined, duration: number) {
  const [result, setResult] = useState<{ file: File; values: number[] }>();
  useEffect(() => {
    // Decoding needs the entire recording, even when the compressed file is small.
    if (!file || !duration || file.size > 12 * 1024 ** 2 || duration > 180) return;
    let active = true;
    // Finish any uninterruptible decode before starting another.
    pending = pending.then(async () => {
      if (!active) return;
      let values = cache.get(file);
      if (!values) {
        try {
          const data = await file.arrayBuffer();
          if (!active) return;
          const context = new OfflineAudioContext(1, 1, 12000);
          values = peaks(await context.decodeAudioData(data));
          cache.set(file, values);
        } catch {
          return;
        }
      }
      if (active) setResult({ file, values });
    });
    return () => {
      active = false;
    };
  }, [file, duration]);
  if (!file) return;
  return result?.file === file ? result.values : undefined;
}
