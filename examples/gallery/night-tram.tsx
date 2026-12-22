import { useEffect, useRef, useState } from 'react';

export const sceneLength = 9;
export const scenes = ['Doors closing', 'River crossing', 'Into the tunnel', 'Terminus'];

export function time(seconds: number) {
  return '0:' + String(Math.floor(seconds)).padStart(2, '0');
}

export function Cover() {
  return (
    <svg viewBox="0 0 160 160" aria-hidden="true" style={{ display: 'block', width: '100%' }}>
      <path fill="#374561" d="M0 0h160v160H0z" />
      <circle cx="112" cy="50" r="32" fill="#ffce88" />
      <path fill="#202138" d="M0 70h24V50h14v30h8V62h18v20h50V68h12V56h26v12h8v92H0z" />
      <path fill="none" stroke="#131528" d="M0 15l160 40M0 40l160-20M31 70l24-38 23 38" />
      <path fill="#df6140" d="M0 77q0-12 12-12h63q19 0 19 18v55L0 150z" />
      <path fill="#131528" d="M0 78h12v28H0zM18 78h30v28H18zM55 78h31v28H55z" />
      <path fill="#ffce88" d="M0 81h9v21H0zM21 81h24v21H21zM58 81h25v21H58zM0 113h94v4H0z" />
      <circle cx="76" cy="127" r="5" fill="#fff5bf" />
      <circle cx="30" cy="127" r="5" fill="#fff5bf" />
      <path fill="#131528" d="M0 142l94-9 66-29v56H0z" />
    </svg>
  );
}

export function useScore(clip?: { end?: number; speed?: number; onEnd: () => void }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const media = audio.current!;
    const card = media.closest('article');
    const observer = new MutationObserver(() => {
      if (card?.hidden) media.pause();
    });
    if (card) observer.observe(card, { attributes: true, attributeFilter: ['hidden'] });
    return () => {
      observer.disconnect();
      media.pause();
    };
  }, []);

  const speed = clip?.speed ?? 1;
  useEffect(() => {
    const media = audio.current!;
    media.defaultPlaybackRate = speed;
    media.playbackRate = speed;
  }, [speed]);

  useEffect(() => {
    if (clip?.end === undefined || !playing) return;
    const media = audio.current!;
    const { end, onEnd } = clip;
    let timer: number;
    function checkEnd() {
      clearTimeout(timer);
      if (media.paused) return;
      const remaining = end - media.currentTime;
      if (remaining <= 0) onEnd();
      else timer = window.setTimeout(checkEnd, (remaining * 1000) / media.playbackRate);
    }
    checkEnd();
    // A short loop can seek back before the next timeupdate changes React state.
    media.addEventListener('seeked', checkEnd);
    return () => {
      clearTimeout(timer);
      media.removeEventListener('seeked', checkEnd);
    };
  }, [clip, playing]);

  function seek(seconds: number) {
    audio.current!.currentTime = seconds;
    setPosition(seconds);
  }

  function play(offset?: number, source?: string) {
    const media = audio.current!;
    if (source && media.getAttribute('src') !== source) media.src = source;
    else if (media.error) media.load();
    if (offset !== undefined) seek(offset);
    setFailed(false);
    media.play().catch((error) => {
      if (error.name !== 'AbortError') setFailed(true);
    });
  }

  const pause = () => audio.current!.pause();
  const media = (
    <audio
      ref={audio}
      src="last-car.mp3"
      preload="none"
      onEnded={clip?.onEnd}
      onPlaying={() => setPlaying(true)}
      onPause={() => setPlaying(false)}
      onTimeUpdate={(event) => setPosition(event.currentTarget.currentTime)}
      onError={() => {
        setPlaying(false);
        setFailed(true);
      }}
    />
  );
  const currentTime = () => audio.current!.currentTime;
  return { media, playing, position, currentTime, failed, seek, play, pause };
}
