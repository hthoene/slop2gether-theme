/* global AbortController, cancelAnimationFrame, requestAnimationFrame */

import { formatDuration } from './duration.mjs';
import { findTexts } from './language.mjs';
import { mediaClock } from './media-clock.mjs';
import { buildPlayer } from './video-player-build.mjs';
import { setButton } from './video-player-parts.mjs';
import { connectKeys } from './video-player-keys.mjs';
import { connectStage } from './video-player-stage.mjs';
import { connectTracks } from './video-player-tracks.mjs';

export const videoPlayerTexts = {
  play: 'Play',
  pause: 'Pause',
  replay: 'Play again',
  position: 'Position',
  progress: (time, duration) => `${time} of ${duration}`,
  chapters: 'Chapters',
  currentChapter: (chapter) => `Chapters: ${chapter}`,
  mute: 'Mute',
  unmute: 'Unmute',
  volume: 'Volume',
  silent: 'No sound',
  captions: 'Captions',
  captionsOff: 'Off',
  currentCaptions: (track) => `Captions: ${track}`,
  speed: 'Speed',
  currentSpeed: (speed) => `Speed: ${speed}`,
  pictureInPicture: 'Picture in picture',
  enterFullscreen: 'Full screen',
  exitFullscreen: 'Exit full screen',
  loading: 'Loading…',
  error: 'This video can’t be loaded. Check your connection and try again.',
  retry: 'Try again',
};

const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2];

function connectPlayback(video, parts, labels, signal) {
  const { play, time, seek, timeline, chapterButton, chapterName, hint } = parts;
  let marks = [];
  let frame;
  let spoken;
  const duration = () => (Number.isFinite(video.duration) ? video.duration : 0);
  const chapterAt = (at) => marks.findLast(({ start }) => start <= at + 0.05);
  const words = (seconds) => {
    const locale = play.closest('[lang]')?.lang || undefined;
    return formatDuration(Math.floor(seconds), { unitDisplay: 'long', locale }).label;
  };

  function speak() {
    const chapter = chapterAt(video.currentTime)?.text;
    const progress = labels.progress(words(video.currentTime), words(duration()));
    const text = [progress, chapter].filter(Boolean).join(', ');
    if (text !== spoken) seek.setAttribute('aria-valuetext', text);
    spoken = text;
  }

  function paint() {
    const total = duration();
    const at = video.currentTime;
    seek.disabled = !total;
    if (Number(seek.max) !== total) seek.max = total || 1;
    seek.value = at;
    timeline.style.setProperty('--played', total ? at / total : 0);
    let loaded = 0;
    for (let i = 0; i < video.buffered.length; i++) {
      if (video.buffered.start(i) <= at + 0.1) loaded = video.buffered.end(i);
    }
    timeline.style.setProperty('--loaded', total ? Math.min(1, loaded / total) : 0);
    const text = `${mediaClock(at, total)} / ${total ? mediaClock(total) : '-:--'}`;
    if (time.textContent !== text) time.textContent = text;
    const chapter = chapterAt(at)?.text ?? marks[0]?.text ?? '';
    if (chapterName.textContent !== chapter) chapterName.textContent = chapter;
    // The video can start before its first chapter.
    const name = chapter ? labels.currentChapter(chapter) : labels.chapters;
    if (chapterButton.ariaLabel !== name) chapterButton.ariaLabel = name;
    // A focused slider would read every second aloud while the video plays.
    if (video.paused || doc.activeElement !== seek) speak();
  }

  const doc = video.ownerDocument;
  function run() {
    cancelAnimationFrame(frame);
    paint();
    if (!video.paused && !video.ended) frame = requestAnimationFrame(run);
  }

  function state() {
    const ended = video.ended && !video.seeking;
    const [label, icon] = video.paused
      ? ended
        ? [labels.replay, 'replay']
        : [labels.play, 'play']
      : [labels.pause, 'pause'];
    setButton(play, label, icon);
    hint.update(ended ? 'replay' : 'play', duration() ? mediaClock(duration()) : '');
    run();
  }

  function seekTo(value) {
    video.currentTime = Math.min(Math.max(0, value), duration() || Infinity);
    paint();
    speak();
  }

  function setMarks(chapters) {
    marks = chapters;
    const total = duration();
    parts.marks.replaceChildren(
      ...marks.flatMap(({ start }) => {
        if (!start || start >= total) return [];
        const mark = doc.createElement('i');
        mark.style.insetInlineStart = (start / total) * 100 + '%';
        return [mark];
      }),
    );
    parts.chapterMenu.hidden = !marks.length;
    paint();
  }

  for (const type of ['play', 'pause', 'ended', 'seeked', 'loadedmetadata', 'emptied']) {
    video.addEventListener(type, state, { signal });
  }
  for (const type of ['timeupdate', 'progress', 'durationchange', 'seeking']) {
    video.addEventListener(type, paint, { signal });
  }
  seek.addEventListener('input', () => seekTo(seek.valueAsNumber), { signal });
  seek.addEventListener('focus', speak, { signal });
  signal.addEventListener('abort', () => cancelAnimationFrame(frame));
  state();
  return { seekTo, setMarks, chapterAt, duration };
}

function connectSound(video, { mute, volume }, labels, signal) {
  function update() {
    const off = video.muted || !video.volume;
    setButton(mute, off ? labels.unmute : labels.mute, off ? 'muted' : 'sound');
    volume.value = off ? 0 : video.volume;
    const locale = volume.closest('[lang]')?.lang || undefined;
    const percent = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 0 });
    volume.setAttribute('aria-valuetext', percent.format(off ? 0 : video.volume));
    volume.style.setProperty('--level', off ? 0 : video.volume);
  }
  function set(value) {
    video.volume = Math.min(1, Math.max(0, value));
    video.muted = !video.volume;
  }
  function toggle() {
    if (video.muted || !video.volume) {
      video.muted = false;
      if (!video.volume) video.volume = 0.5;
    } else video.muted = true;
  }
  mute.addEventListener('click', toggle, { signal });
  volume.addEventListener('input', () => set(volume.valueAsNumber), { signal });
  video.addEventListener('volumechange', update, { signal });
  // Some phones leave the level to their own buttons and ignore this property.
  const before = video.volume;
  video.volume = before === 0.5 ? 0.6 : 0.5;
  volume.hidden = video.volume === before;
  video.volume = before;
  update();
  return { toggle, change: (by) => set((video.muted ? 0 : video.volume) + by) };
}

export function connectVideoPlayer(root, { labels: custom, silent = false } = {}) {
  const labels = { ...findTexts(root, 'VideoPlayer', videoPlayerTexts), ...custom };
  const video = root.querySelector('video');
  const events = new AbortController();
  const { signal } = events;
  const controls = video.controls;
  const parts = buildPlayer(root, video, { labels, silent, speeds, signal });
  const playback = connectPlayback(video, parts, labels, signal);
  const sound = silent ? undefined : connectSound(video, parts, labels, signal);

  function toggle() {
    if (!video.paused) return video.pause();
    // A refused or interrupted start leaves the video paused, and errors have their own message.
    video.play().catch(() => {});
  }

  const tracks = connectTracks(video, parts.captionBox, {
    signal,
    onChange(current) {
      playback.setMarks(current.chapters());
      parts.captions.update(current);
    },
  });
  parts.connectMenus({ tracks, playback });
  video.addEventListener('loadedmetadata', () => playback.setMarks(tracks.chapters()), { signal });
  const stage = connectStage(root, video, parts, {
    ...{ labels, toggle, signal },
    chapterAt: playback.chapterAt,
  });
  parts.play.addEventListener('click', toggle, { signal });
  connectKeys(root, video, { parts, playback, sound, tracks, stage, toggle, speeds, signal });
  video.controls = false;
  root.dataset.connected = '';

  return () => {
    events.abort();
    parts.remove();
    video.controls = controls;
    for (const name of [
      'connected',
      'started',
      'ended',
      'failed',
      'loading',
      'idle',
      'fullscreen',
    ]) {
      delete root.dataset[name];
    }
  };
}
