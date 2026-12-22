import { mediaClock } from './media-clock.mjs';
import {
  connectMenu,
  create,
  iconButton,
  setButton,
  setIcon,
  withHint,
} from './video-player-parts.mjs';

const chevron =
  '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor">' +
  '<path d="m4 6 4 4 4-4" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />' +
  '</svg>';

function range(label, attributes) {
  return create('input', {
    type: 'range',
    'aria-label': label,
    step: 'any',
    min: 0,
    ...attributes,
  });
}

function buildTimeline(labels) {
  const seek = range(labels.position, { 'data-seek': '', max: 1, value: 0 });
  const marks = create('span', { 'data-marks': '', 'aria-hidden': 'true' });
  const peek = create('span', { 'data-peek': '', 'aria-hidden': 'true' });
  const rail = create('span', { 'data-rail': '', 'aria-hidden': 'true' }, marks);
  const timeline = create('div', { 'data-timeline': '', dir: 'ltr' }, rail, seek, peek);
  return { timeline, rail, marks, seek, peek };
}

function buildOverlay(labels) {
  const hintIcon = create('span');
  const hintText = create('bdi');
  const hint = create('span', { 'data-hint': '', 'aria-hidden': 'true' }, hintIcon, hintText);
  const captionBox = create('p', { 'data-captions': '' });
  const loading = create('span', { 'data-spinner': '', 'aria-hidden': 'true' });
  const retry = create('button', { type: 'button', class: 's2g-button' }, labels.retry);
  const error = create('div', { 'data-error': '', role: 'alert' });
  const status = create('span', { 'data-status': '', role: 'status' });
  const overlay = create('div', { 'data-overlay': '' }, hint, loading, captionBox, error, status);
  return {
    ...{ overlay, captionBox, error, retry, status },
    hint: {
      update(icon, text) {
        setIcon(hintIcon, icon);
        hintText.textContent = text;
      },
    },
  };
}

function captionControl(labels, signal) {
  const button = iconButton('captions', 'c');
  const wrapper = withHint(button, labels.captions, 'c', signal);
  let menu;
  function update(tracks) {
    const available = tracks?.captions() ?? [];
    const current = tracks?.selected();
    wrapper.hidden = !available.length;
    button.toggleAttribute('data-on', !!current);
    if (available.length > 1) {
      button.removeAttribute('aria-pressed');
      setButton(button, labels.currentCaptions(current?.label || labels.captionsOff));
    } else {
      button.setAttribute('aria-pressed', String(!!current));
      setButton(button, labels.captions);
    }
    menu?.update();
  }
  function connect(tracks) {
    menu = connectMenu(button, {
      label: labels.captions,
      signal,
      read() {
        const list = tracks.captions();
        if (list.length < 2) return null;
        const options = list.map((track) => ({
          label: track.label || track.language,
          lang: track.language,
          selected: track === tracks.selected(),
        }));
        return [{ label: labels.captionsOff, selected: !tracks.selected() }, ...options];
      },
      choose: (index) => tracks.select(tracks.captions()[index - 1]),
    });
    button.addEventListener('click', () => tracks.captions().length < 2 && tracks.toggle(), {
      signal,
    });
    menu.update();
  }
  return { button, wrapper, update, connect, isOpen: () => menu.isOpen() };
}

function speedControl(video, labels, speeds, signal) {
  const button = create('button', { type: 'button', class: 's2g-button', 'data-speed': '' });
  const wrapper = withHint(button, labels.speed, '', signal);
  const text = (rate) => `${rate}×`;
  function update() {
    button.textContent = text(video.playbackRate);
    setButton(button, labels.currentSpeed(text(video.playbackRate)));
  }
  video.addEventListener('ratechange', update, { signal });
  update();
  return {
    wrapper,
    connect() {
      const menu = connectMenu(button, {
        label: labels.speed,
        signal,
        read: () =>
          speeds.map((rate) => ({ label: text(rate), selected: rate === video.playbackRate })),
        choose: (index) => (video.playbackRate = speeds[index]),
      });
      menu.update();
      return menu;
    },
  };
}

export function buildPlayer(root, video, { labels, silent, speeds, signal }) {
  const line = buildTimeline(labels);
  const view = buildOverlay(labels);
  const play = iconButton('play', 'k');
  const time = create('bdi', { 'data-time': '', dir: 'ltr' });
  const chapterName = create('span');
  const chapterButton = create(
    'button',
    { type: 'button', class: 's2g-button', 'aria-label': labels.chapters },
    chapterName,
  );
  chapterButton.insertAdjacentHTML('beforeend', chevron);
  const chapterMenu = create('div', { class: 's2g-action-menu', 'data-chapters': '' });
  chapterMenu.append(chapterButton);
  const mute = iconButton('sound', 'm');
  const volume = range(labels.volume, { 'data-volume': '', max: 1 });
  const captions = captionControl(labels, signal);
  const speed = speedControl(video, labels, speeds, signal);
  const picture = iconButton('picture');
  setButton(picture, labels.pictureInPicture);
  const fullscreen = iconButton('enter', 'f');
  const sound = silent
    ? [create('span', { 'data-silent': '' }, labels.silent)]
    : [withHint(mute, labels.mute, 'm', signal), volume];
  const pictureItem = withHint(picture, labels.pictureInPicture, '', signal);
  const fullscreenItem = withHint(fullscreen, labels.enterFullscreen, 'f', signal);
  const options = [captions.wrapper, speed.wrapper, pictureItem, fullscreenItem];
  const bar = create('div', { 'data-controls': '' }, line.timeline, play, time);
  bar.append(chapterMenu, ...sound, ...options);
  root.append(view.overlay, bar);
  const menus = [captions];

  return {
    ...line,
    ...view,
    ...{ play, time, chapterButton, chapterName, chapterMenu, mute, volume, captions },
    ...{ picture, pictureItem, fullscreen, fullscreenItem, bar },
    menuOpen: () => menus.some((menu) => menu.isOpen()),
    connectMenus({ tracks, playback }) {
      captions.connect(tracks);
      const chapters = connectMenu(chapterButton, {
        label: labels.chapters,
        signal,
        read: () =>
          tracks.chapters().map((chapter) => ({
            label: chapter.text,
            time: mediaClock(chapter.start, playback.duration()),
            selected: chapter.start === playback.chapterAt(video.currentTime)?.start,
          })),
        choose: (index) => playback.seekTo(tracks.chapters()[index].start),
      });
      chapters.update();
      menus.push(chapters, speed.connect());
    },
    remove() {
      view.overlay.remove();
      bar.remove();
    },
  };
}
