import { useRef, useState } from 'react';
import { Typography, VoiceRecorder } from '@slop2gether/react';
import type { Example } from './gallery';
import { AudioFile } from './audio-file';
import { useVoiceRecording } from './voice-recording';

async function testTone(signal: AbortSignal) {
  const context = new AudioContext();
  signal.addEventListener('abort', () => void context.close());
  const output = context.createMediaStreamDestination();
  const oscillator = context.createOscillator();
  oscillator.frequency.value = 330;
  const gain = context.createGain();
  gain.gain.value = 0.1;
  oscillator.connect(gain).connect(output);
  oscillator.start();
  await context.resume();
  return output.stream;
}

function LineCheck() {
  const root = useRef<HTMLDivElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const controls = useVoiceRecording(root, (file) => setFiles([...files, file]), testTone);
  return (
    <div ref={root} style={{ maxInlineSize: '24rem', marginInline: 'auto' }}>
      <Typography style={{ marginBlockEnd: 'var(--s2g-space-3)' }}>
        Line check for the stage crew. This records a test tone without using your microphone.
      </Typography>
      <VoiceRecorder {...controls} startLabel="Record test tone" requestingLabel="Starting tone" />
      {files.map((file, index) => (
        <AudioFile key={index} file={file} label={'Draft · Take ' + (index + 1)} />
      ))}
    </div>
  );
}

export default {
  group: 'Fields',
  render: LineCheck,
  icon: 'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v4M9 22h6',
} satisfies Example;
