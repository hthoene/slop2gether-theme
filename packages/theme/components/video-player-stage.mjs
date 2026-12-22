/* global clearTimeout, document, HTMLMediaElement, ResizeObserver, setTimeout */

import { mediaClock } from './media-clock.mjs';
import { setButton } from './video-player-parts.mjs';

function connectPeek({ timeline, rail, seek, peek }, video, chapterAt, signal) {
  function show(at) {
    const chapter = chapterAt(at)?.text;
    peek.textContent = [mediaClock(at, video.duration), chapter].filter(Boolean).join('  ');
    const width = timeline.clientWidth;
    const half = peek.offsetWidth / 2;
    const x = rail.offsetLeft + (at / video.duration) * rail.clientWidth;
    peek.style.left = Math.min(Math.max(half, x), width - half) + 'px';
    timeline.dataset.peeking = '';
  }
  const hide = () => delete timeline.dataset.peeking;
  seek.addEventListener(
    'pointermove',
    (event) => {
      if (seek.disabled || (event.pointerType !== 'mouse' && !event.pressure)) return;
      const box = rail.getBoundingClientRect();
      const part = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
      show(part * video.duration);
    },
    { signal },
  );
  seek.addEventListener('pointerleave', hide, { signal });
  seek.addEventListener('pointercancel', hide, { signal });
  seek.addEventListener('pointerup', (event) => event.pointerType !== 'mouse' && hide(), {
    signal,
  });
}

/* Shows loading and errors, and offers a second attempt from the same position. */
function connectHealth(root, video, { error, retry, status, play, bar }, labels, signal) {
  let timer;
  let resume = 0;
  const message = document.createElement('p');
  message.textContent = labels.error;

  function loading(value) {
    clearTimeout(timer);
    if (!value) {
      root.removeAttribute('data-loading');
      if (status.textContent === labels.loading) status.textContent = '';
      return;
    }
    // Short gaps while seeking need no message.
    timer = setTimeout(() => {
      root.dataset.loading = '';
      status.textContent = labels.loading;
    }, 300);
  }

  function setBusy(value) {
    for (const name of ['aria-busy', 'aria-disabled']) {
      if (value) retry.setAttribute(name, 'true');
      else retry.removeAttribute(name);
    }
  }

  function fail() {
    if ('failed' in root.dataset && !retry.ariaBusy) return;
    loading(false);
    setBusy(false);
    resume = video.currentTime || resume;
    const focused = bar.contains(document.activeElement) || document.activeElement === root;
    root.dataset.failed = '';
    bar.inert = true;
    message.removeAttribute('aria-hidden');
    error.prepend(message);
    if (!retry.isConnected) error.append(retry);
    if (focused) retry.focus({ preventScroll: true });
  }

  /* The controls return once the video loads. Until then a key could hit the wrong button. */
  function again() {
    if (retry.ariaBusy) return;
    setBusy(true);
    // The message returns to screen readers if this attempt fails too.
    message.ariaHidden = 'true';
    retry.focus({ preventScroll: true });
    loading(true);
    video.load();
    if (resume) video.currentTime = resume;
    video.play().catch(() => {});
  }

  function recover() {
    if (!('failed' in root.dataset)) return;
    const focused = error.contains(document.activeElement);
    setBusy(false);
    delete root.dataset.failed;
    bar.inert = false;
    error.replaceChildren();
    if (focused) play.focus({ preventScroll: true });
  }

  video.addEventListener('waiting', () => loading(!video.paused), { signal });
  for (const type of ['playing', 'canplay', 'pause', 'ended', 'emptied']) {
    video.addEventListener(type, () => loading(false), { signal });
  }
  video.addEventListener('loadedmetadata', recover, { signal });
  video.addEventListener('error', fail, { signal });
  // Sources report their own errors without bubbling. The last one leaves nothing to try.
  video.addEventListener('error', ({ target }) => target.matches('source:last-of-type') && fail(), {
    capture: true,
    signal,
  });
  retry.addEventListener('click', again, { signal });
  signal.addEventListener('abort', () => clearTimeout(timer));
  // Failures before this point sent no event. A new video also reports no source for a moment.
  const check = setTimeout(() => {
    if (video.error || video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) fail();
  });
  signal.addEventListener('abort', () => clearTimeout(check));
}

/* Hides the controls in full screen while the video plays and nobody uses them. */
function connectIdle(root, video, { bar, menuOpen }, signal) {
  let timer;
  let mouse = false;
  const isFullscreen = () => document.fullscreenElement === root;
  const busy = () =>
    video.paused ||
    menuOpen() ||
    bar.matches(':has(:focus-visible)') ||
    (mouse && bar.matches(':hover'));

  function wake() {
    clearTimeout(timer);
    delete root.dataset.idle;
    if (!isFullscreen()) return;
    timer = setTimeout(() => {
      if (busy()) wake();
      else root.dataset.idle = '';
    }, 2500);
  }
  root.addEventListener(
    'pointermove',
    (event) => {
      mouse = event.pointerType === 'mouse';
      if (mouse) wake();
    },
    { signal },
  );
  for (const type of ['keydown', 'focusin']) root.addEventListener(type, wake, { signal });
  bar.addEventListener('pointerdown', wake, { signal });
  for (const type of ['play', 'pause']) video.addEventListener(type, wake, { signal });
  signal.addEventListener('abort', () => clearTimeout(timer));
  return wake;
}

function connectWindows(root, video, parts, { labels, wake, signal }) {
  const { fullscreen, fullscreenItem, picture, pictureItem } = parts;
  const own = document.fullscreenEnabled && root.requestFullscreen;
  fullscreenItem.hidden = !own && !video.webkitEnterFullscreen;
  pictureItem.hidden = !document.pictureInPictureEnabled || video.disablePictureInPicture;

  function toggleFullscreen() {
    if (document.fullscreenElement === root) document.exitFullscreen();
    else if (own) root.requestFullscreen().catch(() => {});
    else video.webkitEnterFullscreen?.();
  }
  function update() {
    const active = document.fullscreenElement === root;
    root.toggleAttribute('data-fullscreen', active);
    const label = active ? labels.exitFullscreen : labels.enterFullscreen;
    setButton(fullscreen, label, active ? 'leave' : 'enter');
    wake();
  }
  function togglePicture() {
    if (document.pictureInPictureElement === video) document.exitPictureInPicture();
    else video.requestPictureInPicture().catch(() => {});
  }
  const pictureState = () =>
    picture.setAttribute('aria-pressed', String(document.pictureInPictureElement === video));
  document.addEventListener('fullscreenchange', update, { signal });
  fullscreen.addEventListener('click', toggleFullscreen, { signal });
  picture.addEventListener('click', togglePicture, { signal });
  video.addEventListener('enterpictureinpicture', pictureState, { signal });
  video.addEventListener('leavepictureinpicture', pictureState, { signal });
  pictureState();
  update();
  return toggleFullscreen;
}

export function connectStage(root, video, parts, { labels, toggle, chapterAt, signal }) {
  const start = () => (root.dataset.started = '');
  // Captions sit above the controls in full screen, where the bar covers part of the picture.
  const size = new ResizeObserver(() => {
    root.style.setProperty('--bar-height', parts.bar.offsetHeight + 'px');
  });
  size.observe(parts.bar);
  signal.addEventListener('abort', () => size.disconnect());
  video.addEventListener('play', start, { signal });
  video.addEventListener('seeking', start, { signal });
  video.addEventListener('ended', () => (root.dataset.ended = ''), { signal });
  for (const type of ['play', 'seeking']) {
    video.addEventListener(type, () => delete root.dataset.ended, { signal });
  }
  if (video.currentTime || !video.paused) start();
  connectPeek(parts, video, chapterAt, signal);
  connectHealth(root, video, parts, labels, signal);
  const wake = connectIdle(root, video, parts, signal);
  const toggleFullscreen = connectWindows(root, video, parts, { labels, wake, signal });

  let hidden = false;
  video.addEventListener('pointerdown', () => (hidden = 'idle' in root.dataset), { signal });
  video.addEventListener(
    'click',
    (event) => {
      wake();
      root.focus({ preventScroll: true });
      // A first tap only brings the controls back. A mouse has already shown them by moving.
      if (!hidden || event.pointerType === 'mouse') toggle();
    },
    { signal },
  );
  return {
    toggleFullscreen,
    announce(text) {
      parts.status.textContent = text;
    },
  };
}
