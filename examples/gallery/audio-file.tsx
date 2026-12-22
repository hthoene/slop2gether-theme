import { useEffect, useRef, useState } from 'react';
import { AudioAttachment } from '@slop2gether/react';
import { useFilePeaks } from './file-peaks';

export function AudioFile({ file, label = file.name }: { file: File; label?: string }) {
  const [src, setSrc] = useState('');
  const [duration, setDuration] = useState(0);
  const peaks = useFilePeaks(file, duration);
  const amplitudes =
    peaks &&
    Array.from({ length: peaks.length / 2 }, (_, index) =>
      Math.max(peaks[index * 2], peaks[index * 2 + 1]),
    );
  const observer = useRef<MutationObserver | null>(null);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setSrc(url);
    return () => {
      observer.current?.disconnect();
      URL.revokeObjectURL(url);
    };
  }, [file]);

  function solo(media: HTMLAudioElement) {
    media
      .closest('[role="log"]')
      ?.querySelectorAll('audio')
      .forEach((other) => {
        if (other !== media) other.pause();
      });
    const card = media.closest('article');
    if (!card || observer.current) return;
    observer.current = new MutationObserver(() => {
      if (card.hidden) media.pause();
    });
    observer.current.observe(card, { attributes: true, attributeFilter: ['hidden'] });
  }

  return src ? (
    <AudioAttachment
      src={src}
      label={label}
      amplitudes={amplitudes}
      beforePlay={solo}
      onDuration={setDuration}
    />
  ) : null;
}
