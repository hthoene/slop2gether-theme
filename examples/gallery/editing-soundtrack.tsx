import {
  audioMixerGains,
  fitAudioFade,
  type AudioFadeValue,
  type AudioMixerTrack,
  type TimelineTrack,
} from '@slop2gether/react';
import { frameRate, sources, type sequence } from './editing-clips';

const parts = [
  { id: 'A1', label: 'Canal', volume: 64 },
  { id: 'A2', label: 'Bells', volume: 78 },
];

export const channels: AudioMixerTrack[] = parts.map((part) => ({
  ...part,
  label: part.id + ' · ' + part.label,
}));

const sampleRate = 12000;
const samplesPerFrame = sampleRate / frameRate;
const motifs = [
  [293.66, 440, 493.88, 440],
  [369.99, 293.66, 220, 246.94],
  [587.33, 493.88, 440, 659.25],
  [440, 369.99, 329.63, 293.66],
];

function renderSource(index: number) {
  const canal = new Float32Array(6 * sampleRate);
  const bells = new Float32Array(canal.length);
  let seed = index + 1;
  let water = 0;
  for (let i = 0; i < canal.length; i++) {
    const time = i / sampleRate;
    const edge = Math.min(1, time * 12, (6 - time) * 4);
    seed = (seed * 16807) % 2147483647;
    water += 0.14 * (seed / 1073741824 - 1 - water);
    const swell = Math.sin(time * 2.4 + index + 0.5 * Math.sin(time * 4));
    canal[i] = water * (0.25 + 0.35 * swell ** 2) * edge;

    const age = time % 1.5;
    const pitch = motifs[index][Math.floor(time / 1.5)];
    const phase = 2 * Math.PI * pitch * age;
    const envelope = Math.min(1, age * 120, (1.5 - age) * 12) * Math.exp(-2.2 * age);
    bells[i] = 0.21 * envelope * (Math.sin(phase) + 0.32 * Math.sin(2.01 * phase));
  }
  return { A1: canal, A2: bells };
}

function waveform(data: Float32Array, offset: number, frames: number) {
  const bars = Math.min(180, frames);
  const path = Array.from({ length: bars }, (_, bar) => {
    const frame = offset + Math.floor((bar * frames) / bars);
    const start = (frame * samplesPerFrame) % data.length;
    let peak = 0;
    for (let i = start; i < start + samplesPerFrame; i++) {
      peak = Math.max(peak, Math.abs(data[i]));
    }
    const height = Math.min(10, Math.ceil(peak * 32));
    return 'M' + bar + ' ' + (10 - height) + 'v' + 2 * height;
  });
  return (
    <svg viewBox={'0 0 ' + bars + ' 20'} width="100%" height="100%" preserveAspectRatio="none">
      <path d={path.join('')} stroke="currentColor" strokeWidth="0.75" />
    </svg>
  );
}

type Cut = ReturnType<typeof sequence>;
type Recordings = Record<string, Record<string, Float32Array<ArrayBuffer>>>;

export function createRecordings(): Recordings {
  return Object.fromEntries(sources.map(({ id }, index) => [id, renderSource(index)]));
}

export function audioTracks({ items }: Cut, recordings: Recordings): TimelineTrack[] {
  return parts.map(({ id, label }) => ({
    id,
    label: id,
    kind: 'audio',
    clips: items.map(({ source, start, end, frames, audioOffset, id: clip }) => ({
      id: id + '-' + clip,
      label: label + ' · ' + source.id,
      start,
      end,
      preview: waveform(recordings[source.id][id], audioOffset, frames),
    })),
  }));
}

function applyFade(
  gain: AudioParam,
  value: AudioFadeValue,
  duration: number,
  start: number,
  origin: number,
  now: number,
) {
  const { fadeIn, fadeOut } = fitAudioFade(value, duration);
  const time = Math.max(origin, now);
  const frame = start + (time - origin) * frameRate;
  const at = (point: number) => origin + (point - start) / frameRate;
  const out = duration - fadeOut;
  const level = Math.min(
    1,
    fadeIn ? frame / fadeIn : 1,
    fadeOut ? (duration - frame) / fadeOut : 1,
  );
  gain.cancelScheduledValues(time);
  gain.setValueAtTime(Math.max(0, level), time);
  if (frame < fadeIn) gain.linearRampToValueAtTime(1, at(fadeIn));
  if (fadeOut && frame < duration) {
    if (frame < out && out > fadeIn) gain.setValueAtTime(1, at(out));
    gain.linearRampToValueAtTime(0, at(duration));
  }
}

export function schedule(
  context: BaseAudioContext,
  mix: AudioMixerTrack[],
  recordings: Recordings,
  fades: Record<string, AudioFadeValue>,
  { items, duration }: Cut,
  start: number,
  end: number,
  origin: number,
) {
  const levels = audioMixerGains(mix);
  const outputs = mix.map(({ id }) => {
    const gain = context.createGain();
    gain.gain.value = levels[id];
    const fade = context.createGain();
    applyFade(fade.gain, fades[id], duration, start, origin, origin);
    const meter = context.createAnalyser();
    meter.fftSize = 4096;
    gain.connect(fade).connect(meter).connect(context.destination);
    return { id, gain, fade, meter, samples: new Float32Array(meter.fftSize) };
  });
  const buffers = new Map<string, AudioBuffer>();
  for (const clip of items) {
    const first = Math.max(start, clip.start);
    const last = Math.min(end, clip.end);
    if (first >= last) continue;
    const offset = (clip.audioOffset + first - clip.start) / frameRate;
    for (const { id, gain } of outputs) {
      const key = clip.source.id + id;
      let buffer = buffers.get(key);
      if (!buffer) {
        const data = recordings[clip.source.id][id];
        buffer = context.createBuffer(1, data.length, sampleRate);
        buffer.copyToChannel(data, 0);
        buffers.set(key, buffer);
      }
      const node = context.createBufferSource();
      node.buffer = buffer;
      node.loop = true;
      node.connect(gain);
      node.start(
        origin + (first - start) / frameRate,
        offset % buffer.duration,
        (last - first) / frameRate,
      );
    }
  }

  return {
    frame: () => start + Math.floor(Math.max(0, context.currentTime - origin) * frameRate),
    setFade(id: string, value: AudioFadeValue) {
      const output = outputs.find((track) => track.id === id);
      if (output) applyFade(output.fade.gain, value, duration, start, origin, context.currentTime);
    },
    adjust(next: AudioMixerTrack[]) {
      const levels = audioMixerGains(next);
      for (const { id, gain } of outputs) {
        gain.gain.setTargetAtTime(levels[id], context.currentTime, 0.005);
      }
    },
    read() {
      const peaks: Record<string, number> = {};
      for (const { id, meter, samples } of outputs) {
        meter.getFloatTimeDomainData(samples);
        let peak = 0;
        for (const value of samples) peak = Math.max(peak, Math.abs(value));
        peaks[id] = 20 * Math.log10(peak);
      }
      return peaks;
    },
  };
}

function wavHeader(bytes: number) {
  const header = new DataView(new ArrayBuffer(44));
  const tag = (offset: number, name: string) => {
    for (let i = 0; i < name.length; i++) header.setUint8(offset + i, name.charCodeAt(i));
  };
  tag(0, 'RIFF');
  header.setUint32(4, bytes + 36, true);
  tag(8, 'WAVEfmt ');
  header.setUint32(16, 16, true);
  header.setUint16(20, 1, true); // PCM
  header.setUint16(22, 1, true); // Mono
  header.setUint32(24, sampleRate, true);
  header.setUint32(28, sampleRate * 2, true);
  header.setUint16(32, 2, true);
  header.setUint16(34, 16, true);
  tag(36, 'data');
  header.setUint32(40, bytes, true);
  return header;
}

function encodePcm(buffer: AudioBuffer) {
  const samples = buffer.getChannelData(0);
  const pcm = new DataView(new ArrayBuffer(samples.length * 2));
  for (let i = 0; i < samples.length; i++) {
    const value = Math.max(-1, Math.min(1, samples[i]));
    pcm.setInt16(i * 2, Math.round(value * (value < 0 ? 32768 : 32767)), true);
  }
  return new Blob([pcm]);
}

export async function renderWav(
  mix: AudioMixerTrack[],
  recordings: Recordings,
  fades: Record<string, AudioFadeValue>,
  cut: Cut,
  start: number,
  end: number,
) {
  const bytes = (end - start) * samplesPerFrame * 2;
  if (bytes + 36 > 0xffffffff) throw new RangeError('Mix exceeds the RIFF size limit.');
  const chunks: BlobPart[] = [wavHeader(bytes)];
  // Bound the working buffer even when a still has been extended for hours.
  const minute = 60 * frameRate;
  for (let first = start; first < end; first += minute) {
    const last = Math.min(end, first + minute);
    const context = new OfflineAudioContext(1, (last - first) * samplesPerFrame, sampleRate);
    schedule(context, mix, recordings, fades, cut, first, last, 0);
    chunks.push(encodePcm(await context.startRendering()));
  }
  return new Blob(chunks, { type: 'audio/wav' });
}
