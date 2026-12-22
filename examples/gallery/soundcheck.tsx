import { useState } from 'react';
import { AudioFile } from './audio-file';

export const soundcheckLabel = 'Horn soundcheck · Line 3';

function hornCheck() {
  const rate = 16000;
  const notes = [196, 246.94, 293.66, 0, 392, 329.63, 293.66, 0, 246.94, 196];
  const frames = rate * notes.length * 0.6;
  const buffer = new ArrayBuffer(44 + frames * 2);
  const header = new DataView(buffer);
  const tag = (offset: number, value: string) =>
    new Uint8Array(buffer, offset, value.length).set(new TextEncoder().encode(value));

  tag(0, 'RIFF');
  header.setUint32(4, buffer.byteLength - 8, true);
  tag(8, 'WAVEfmt ');
  header.setUint32(16, 16, true);
  header.setUint16(20, 1, true);
  header.setUint16(22, 1, true);
  header.setUint32(24, rate, true);
  header.setUint32(28, rate * 2, true);
  header.setUint16(32, 2, true);
  header.setUint16(34, 16, true);
  tag(36, 'data');
  header.setUint32(40, frames * 2, true);

  for (let i = 0; i < frames; i++) {
    const index = Math.floor(i / (rate * 0.6));
    const time = i / rate - index * 0.6;
    const phase = 2 * Math.PI * notes[index] * time;
    const tone = Math.sin(phase) + 0.4 * Math.sin(2 * phase) + 0.2 * Math.sin(3 * phase);
    const gain = Math.min(1, time * 25, (0.6 - time) * 10) * Math.exp(-2 * time);
    header.setInt16(44 + i * 2, tone * gain * 12000, true);
  }

  return new File([buffer], 'horn-check.wav', { type: 'audio/wav' });
}

export function Soundcheck() {
  const [file] = useState(hornCheck);
  return <AudioFile file={file} label={soundcheckLabel} />;
}
