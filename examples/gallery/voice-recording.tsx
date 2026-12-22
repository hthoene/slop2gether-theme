import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import type { VoiceRecorderProps } from '@slop2gether/react';
import { AudioFile, recordingLengths } from './audio-file';

type Source = (signal: AbortSignal) => Promise<MediaStream>;
type Take = {
  state: VoiceRecorderProps['state'];
  elapsed?: number;
  file?: File;
  error?: string;
};

function release(stream: MediaStream) {
  for (const track of stream.getTracks()) {
    if (track.readyState !== 'ended') track.stop();
  }
}

function watchVisibility(root: HTMLElement, signal: AbortSignal, cancel: () => void) {
  const observer = new MutationObserver(() => {
    if (root.closest('[hidden]')) cancel();
  });
  for (let node: HTMLElement | null = root; node; node = node.parentElement) {
    observer.observe(node, { attributeFilter: ['hidden'] });
  }
  signal.addEventListener('abort', () => observer.disconnect());
  window.addEventListener('pagehide', cancel, { signal });
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) cancel();
    },
    { signal },
  );
}

function recording(chunks: Blob[], seconds: number) {
  const type = chunks[0].type.split(';')[0];
  const extension = type === 'audio/mp4' ? 'm4a' : type.split('/')[1] || 'webm';
  const file = new File(chunks, 'Voice message.' + extension, { type: type || 'audio/webm' });
  recordingLengths.set(file, seconds);
  return file;
}

export function useVoiceRecording(
  root: RefObject<HTMLElement | null>,
  attach: (file: File) => void,
  source?: Source,
) {
  const [take, setTake] = useState<Take>({ state: 'idle' });
  const session = useRef<AbortController | null>(null);
  const stop = useRef<(() => void) | null>(null);
  useLayoutEffect(() => () => session.current?.abort(), []);

  function reset(error?: string) {
    session.current?.abort();
    session.current = null;
    stop.current = null;
    setTake({ state: 'idle', error });
  }

  async function start() {
    const container = root.current;
    if (!container || session.current) return;
    if (!window.MediaRecorder || (!source && !navigator.mediaDevices?.getUserMedia)) {
      reset(source ? 'Try another browser.' : 'Use Attach files to choose an audio file instead.');
      return;
    }

    const controller = new AbortController();
    session.current = controller;
    const { signal } = controller;
    watchVisibility(container, signal, () => reset());
    setTake({ state: 'requesting' });
    container.querySelectorAll('audio').forEach((audio) => audio.pause());
    try {
      const stream = await (source
        ? source(signal)
        : navigator.mediaDevices.getUserMedia({ audio: true }));
      if (signal.aborted) return release(stream);
      signal.addEventListener('abort', () => release(stream));
      capture(stream, signal);
    } catch (error) {
      if (signal.aborted) return;
      if (source) reset('Could not record the test tone. Try another browser.');
      else if (error instanceof DOMException && error.name === 'NotAllowedError')
        reset('Allow microphone access and try again, or use Attach files.');
      else reset('Check your microphone and try again, or use Attach files.');
    }
  }

  function capture(stream: MediaStream, signal: AbortSignal) {
    const recorder = new MediaRecorder(stream);
    const chunks: Blob[] = [];
    let seconds = 0;
    recorder.ondataavailable = ({ data }) => {
      if (data.size && !signal.aborted) chunks.push(data);
    };
    recorder.onerror = () => {
      if (!signal.aborted) reset('Recording failed. Try again.');
    };
    recorder.onstop = () => {
      if (signal.aborted) return;
      if (!seconds || !chunks.length) return reset('No audio captured. Try again.');
      const file = recording(chunks, seconds);
      session.current?.abort();
      session.current = null;
      setTake({ state: 'preview', file });
    };
    recorder.start();
    const started = performance.now();
    const elapsed = () => (performance.now() - started) / 1000;
    setTake({ state: 'recording', elapsed: 0 });
    const timer = window.setInterval(
      () => setTake({ state: 'recording', elapsed: elapsed() }),
      250,
    );
    signal.addEventListener('abort', () => {
      clearInterval(timer);
      if (recorder.state !== 'inactive') recorder.stop();
    });
    stop.current = () => {
      stop.current = null;
      seconds = elapsed();
      clearInterval(timer);
      setTake({ state: 'processing' });
      if (recorder.state !== 'inactive') recorder.stop();
      release(stream);
    };
  }

  const controls: VoiceRecorderProps = {
    state: take.state,
    elapsed: take.elapsed,
    error: take.error,
    preview: take.file && <AudioFile file={take.file} label="Recording preview" />,
    onStart: start,
    onStop: () => stop.current?.(),
    onDiscard: () => reset(),
    onAttach: () => {
      if (take.file) attach(take.file);
      reset();
    },
  };
  return controls;
}
