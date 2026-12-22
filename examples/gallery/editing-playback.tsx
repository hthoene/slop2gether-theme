import { useEffect, useRef, useState } from 'react';
import { AudioFade, AudioMixer, Notice, type AudioFadeValue } from '@slop2gether/react';
import { frameRate, type sequence } from './editing-clips';
import { channels, createRecordings, renderWav, schedule } from './editing-soundtrack';

export function usePlayback() {
  const [recordings] = useState(createRecordings);
  const [mix, setMix] = useState(channels);
  const [fades, setFades] = useState<Record<string, AudioFadeValue>>({
    A1: { fadeIn: 3 * frameRate, fadeOut: 6 * frameRate },
    A2: { fadeIn: 0, fadeOut: 3 * frameRate },
  });
  const [peaks, setPeaks] = useState<Record<string, number>>({});
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const mixer = useRef<HTMLDivElement>(null);
  const output = useRef<ReturnType<typeof schedule> | null>(null);
  const context = useRef<AudioContext | null>(null);
  const timer = useRef<number | undefined>(undefined);

  function close() {
    window.clearInterval(timer.current);
    timer.current = undefined;
    void context.current?.close();
    context.current = null;
    output.current = null;
  }

  function pause() {
    if (timer.current === undefined) return;
    close();
    setPlaying(false);
    setPeaks({});
  }

  useEffect(() => {
    document.addEventListener('visibilitychange', pause);
    window.addEventListener('pagehide', pause);
    return () => {
      document.removeEventListener('visibilitychange', pause);
      window.removeEventListener('pagehide', pause);
      close();
    };
  }, []);

  function play(
    cut: ReturnType<typeof sequence>,
    start: number,
    end: number,
    advance: (frame: number) => void,
  ) {
    pause();
    setPlaying(true);
    setFailed(false);
    try {
      const audio = new AudioContext();
      context.current = audio;
      output.current = schedule(
        audio,
        mix,
        recordings,
        fades,
        cut,
        start,
        end,
        audio.currentTime + 0.02,
      );
      void audio.resume().catch(() => {
        if (context.current !== audio) return;
        pause();
        setFailed(true);
      });
    } catch {
      close();
      setFailed(true);
    }
    const origin = performance.now();
    let previous = start;
    let lastPeak = start - 1;
    timer.current = window.setInterval(() => {
      if (document.hidden || mixer.current?.closest('[hidden]')) {
        pause();
        return;
      }
      const frame =
        output.current?.frame() ??
        start + Math.floor(((performance.now() - origin) * frameRate) / 1000);
      const next = Math.min(frame, end - 1);
      if (previous !== next) {
        advance(next);
        if (output.current && next - lastPeak >= 2) {
          setPeaks(output.current.read());
          lastPeak = next;
        }
        previous = next;
      }
      if (frame >= end) pause();
    }, 1000 / frameRate);
  }

  const controls = (duration: number, position: number) => (
    <>
      {failed && (
        <Notice role="alert" variant="error" label="Audio unavailable">
          Allow audio playback and press Play again to retry.
        </Notice>
      )}
      <AudioMixer
        ref={mixer}
        tracks={mix}
        peaks={peaks}
        renderTrackControls={({ id, label }) => (
          <AudioFade
            label={label}
            aria-label={label + ' fades'}
            duration={duration}
            position={position}
            value={fades[id]}
            formatValue={(frames) => (frames / frameRate).toFixed(2) + ' s'}
            onChange={(value) => {
              setFades({ ...fades, [id]: value });
              output.current?.setFade(id, value);
            }}
          />
        )}
        onChange={(changed) => {
          const next = mix.map((track) => (track.id === changed.id ? changed : track));
          setMix(next);
          output.current?.adjust(next);
        }}
      />
    </>
  );

  function render(cut: ReturnType<typeof sequence>, start: number, end: number) {
    return renderWav(mix, recordings, fades, cut, start, end);
  }

  return { recordings, playing, pause, play, controls, render };
}
