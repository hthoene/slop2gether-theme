import { useEffect, useRef, useState } from 'react';
import {
  AudioMixer,
  audioMixerGains,
  type AudioMixerTrack,
  Button,
  Notice,
  Stack,
  Typography,
} from '@slop2gether/react';
import type { Example } from './gallery';

const parts = [
  { id: 'kick', label: 'Kick', volume: 74 },
  { id: 'bass', label: 'Bass', volume: 58 },
  { id: 'keys', label: 'Keys', volume: 82 },
];

const beat = 60 / 96;
const notes = [110, 110, 130.81, 146.83, 87.31, 87.31, 98, 123.47];
const melody = [
  440, 523.25, 659.25, 0, 587.33, 523.25, 392, 0, 349.23, 440, 523.25, 0, 493.88, 392, 329.63, 392,
];

function tone(hz: number, time: number) {
  return Math.sin(2 * Math.PI * hz * time);
}

function sample(id: string, time: number) {
  const pulse = Math.floor(time / beat);
  const t = time % beat;
  if (id === 'kick') {
    const pitch = 52 * t + 3 * (1 - Math.exp(-45 * t));
    return 0.32 * Math.exp(-12 * t) * tone(1, pitch);
  }
  if (id === 'bass') {
    const envelope = Math.min(1, t * 80, (beat - t) * 12);
    return 0.22 * envelope * Math.exp(-2 * t) * tone(notes[pulse], t);
  }
  const key = melody[Math.floor((2 * time) / beat)];
  const age = t % (beat / 2);
  const envelope = Math.min(1, age * 160, (beat / 2 - age) * 40);
  return 0.12 * envelope * Math.exp(-9 * age) * (tone(key, age) + 0.3 * tone(2 * key, age));
}

function createLoop(context: AudioContext, tracks: AudioMixerTrack[]) {
  const gains = audioMixerGains(tracks);
  const channels = tracks.map(({ id }) => {
    const buffer = context.createBuffer(
      1,
      context.sampleRate * beat * notes.length,
      context.sampleRate,
    );
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = sample(id, i / context.sampleRate);
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const gain = context.createGain();
    gain.gain.value = gains[id];
    const meter = context.createAnalyser();
    meter.fftSize = 8192;
    source.connect(gain).connect(meter).connect(context.destination);
    return { id, source, gain, meter, samples: new Float32Array(meter.fftSize) };
  });
  const start = context.currentTime + 0.02;
  for (const { source } of channels) source.start(start);
  return {
    adjust(next: AudioMixerTrack[]) {
      const levels = audioMixerGains(next);
      for (const { id, gain } of channels) {
        gain.gain.setTargetAtTime(levels[id], context.currentTime, 0.005);
      }
    },
    read() {
      const peaks: Record<string, number> = {};
      for (const { id, meter, samples } of channels) {
        meter.getFloatTimeDomainData(samples);
        let peak = 0;
        for (const value of samples) peak = Math.max(peak, Math.abs(value));
        peaks[id] = 20 * Math.log10(peak);
      }
      return peaks;
    },
  };
}

function useLoop(tracks: AudioMixerTrack[]) {
  const [peaks, setPeaks] = useState<Record<string, number>>({});
  const [failed, setFailed] = useState(false);
  const [loop, setLoop] = useState<ReturnType<typeof createLoop>>();
  const audio = useRef<AudioContext | null>(null);
  const mixer = useRef<HTMLDivElement>(null);

  function closeAudio() {
    void audio.current?.close();
    audio.current = null;
  }

  function stop() {
    closeAudio();
    setLoop(undefined);
    setPeaks({});
  }

  async function play() {
    setFailed(false);
    let context;
    try {
      context = new AudioContext();
      audio.current = context;
      setLoop(createLoop(context, tracks));
      await context.resume();
    } catch {
      if (context && audio.current !== context) return;
      stop();
      setFailed(true);
    }
  }

  useEffect(() => closeAudio, []);

  useEffect(() => {
    if (!loop) return;
    document.addEventListener('visibilitychange', stop);
    const timer = window.setInterval(() => {
      if (mixer.current?.closest('[hidden]')) stop();
      else setPeaks(loop.read());
    }, 120);
    return () => {
      document.removeEventListener('visibilitychange', stop);
      window.clearInterval(timer);
    };
  }, [loop]);

  return { peaks, failed, loop, mixer, stop, play };
}

function LowTide() {
  const [tracks, setTracks] = useState<AudioMixerTrack[]>(parts);
  const { peaks, failed, loop, mixer, stop, play } = useLoop(tracks);
  return (
    <Stack gap="small">
      <Stack direction="row" justify="space-between">
        <div>
          <Typography as="h3" variant="heading">
            Low Tide
          </Typography>
          <Typography variant="caption">Two-bar loop · 96 BPM</Typography>
        </div>
        <Button variant="primary" style={{ minInlineSize: '6rem' }} onClick={loop ? stop : play}>
          {loop ? 'Stop mix' : 'Play mix'}
        </Button>
      </Stack>
      {failed && (
        <Notice role="alert" variant="error" label="Audio unavailable">
          Allow audio playback and press Play mix to retry.
        </Notice>
      )}
      <AudioMixer
        ref={mixer}
        tracks={tracks}
        peaks={peaks}
        onChange={(changed) => {
          const next = tracks.map((track) => (track.id === changed.id ? changed : track));
          setTracks(next);
          loop?.adjust(next);
        }}
      />
    </Stack>
  );
}

export default {
  group: 'Actions',
  fullWidth: true,
  render: LowTide,
  icon: 'M5 3v5m0 4v9M2 8h6v4H2zM12 3v11m0 4v3M9 14h6v4H9zM19 3v3m0 4v11m-3-15h6v4h-6z',
} satisfies Example;
