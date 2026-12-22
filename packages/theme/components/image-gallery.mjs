import { connectDialog } from './dialog.mjs';

const strip = '.s2g-image-gallery-thumbnails';
const frame = '.s2g-image-gallery-frame';

function bindSwipe(root, move, signal) {
  let start;
  root.addEventListener(
    'touchstart',
    (event) => {
      start = event.touches.length === 1 && event.target.closest(frame) ? event.touches[0] : null;
    },
    { signal, passive: true },
  );

  root.addEventListener(
    'touchend',
    (event) => {
      if (!start) return;
      const end = event.changedTouches[0];
      const x = end.clientX - start.clientX;
      const y = end.clientY - start.clientY;
      start = null;
      if (Math.abs(x) < 36 || Math.abs(x) <= Math.abs(y)) return;
      // A horizontal gesture on the opener must not also generate a click.
      if (event.cancelable) event.preventDefault();
      move(x < 0 ? 1 : -1);
    },
    { signal, passive: false },
  );
}

function observeVisibility(root, onChange, signal) {
  const doc = root.ownerDocument;
  const win = doc.defaultView;
  let hovering = win.matchMedia('(hover: hover)').matches && root.matches(':hover');
  let visible = false;

  function update() {
    if (signal.aborted) return;
    onChange(visible && !hovering && !doc.hidden);
  }

  root.addEventListener(
    'pointerenter',
    (event) => {
      if (event.pointerType === 'touch') return;
      hovering = true;
      update();
    },
    { signal },
  );
  root.addEventListener(
    'pointerleave',
    () => {
      hovering = false;
      update();
    },
    { signal },
  );
  doc.addEventListener('visibilitychange', update, { signal });
  const observer = new win.IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  });
  observer.observe(root.querySelector(frame));
  signal.addEventListener('abort', () => {
    observer.disconnect();
  });
}

function bindKeys(root, move, signal) {
  function keydown(event) {
    if (event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    move(event.key === 'ArrowRight' ? 1 : -1, event.target.closest(strip));
  }

  root.addEventListener('keydown', keydown, { signal });
}

function bindPlaybackButton(button, setPlaying, signal) {
  // Pointer focus stops playback before click. Preserve the action the user pressed.
  let wasPlaying;

  function rememberAction() {
    wasPlaying = button.hasAttribute('data-playing');
  }

  function toggle(event) {
    const current = button.hasAttribute('data-playing');
    setPlaying(!(event.detail && wasPlaying !== undefined ? wasPlaying : current));
    wasPlaying = undefined;
  }

  button.addEventListener('pointerdown', rememberAction, { signal });
  button.addEventListener('click', toggle, { signal });
}

function bindPlayback(root, advance, signal) {
  const button = root.querySelector('[data-interval]');
  const interval = Number(button?.dataset.interval);
  if (!Number.isFinite(interval) || interval <= 0) return;

  const win = root.ownerDocument.defaultView;
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)');
  const status = root.querySelector('[role="status"]');
  let playing = !motion.matches && !root.matches(':focus-within');
  let active = false;
  let timer;

  function update() {
    win.clearInterval(timer);
    button.toggleAttribute('data-playing', playing);
    const running = playing && active;
    status.setAttribute('aria-live', running ? 'off' : 'polite');
    if (running) timer = win.setInterval(advance, Math.max(1000, interval));
  }

  function stop() {
    playing = false;
    update();
  }

  function toggle(next) {
    if (root.getAttribute('aria-disabled') === 'true') return;
    playing = next;
    update();
  }

  bindPlaybackButton(button, toggle, signal);
  root.addEventListener('focusin', stop, { signal });
  motion.addEventListener('change', stop, { signal });
  observeVisibility(
    root,
    (visible) => {
      active = visible;
      update();
    },
    signal,
  );
  signal.addEventListener('abort', () => {
    win.clearInterval(timer);
    status.removeAttribute('aria-live');
    button.removeAttribute('data-playing');
  });
  update();
  return stop;
}

export function bindImageGallery(root, select) {
  const dialog = root.querySelector('dialog');
  const opener = root.querySelector('[aria-haspopup="dialog"]');
  const controller = new root.ownerDocument.defaultView.AbortController();
  const { signal } = controller;

  const locked = () => root.getAttribute('aria-disabled') === 'true';

  const stop = bindPlayback(root, advance, signal);
  const disconnect = connectDialog(dialog);

  function advance() {
    if (!dialog.open) move(1, false, true);
  }

  function move(step, focus, automatic = false) {
    if (locked()) return;
    if (!automatic) stop?.();
    const row = (dialog.open ? dialog : root).querySelector(strip);
    const buttons = Array.from(row.children);
    const current = buttons.findIndex((button) => button.hasAttribute('aria-current'));
    const delta = !automatic && row.matches(':dir(rtl)') ? -step : step;
    const index = (current + delta + buttons.length) % buttons.length;
    select(index);
    if (focus) buttons[index].focus();
  }

  function click(event) {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.matches('[data-close]')) {
      dialog.requestClose();
      return;
    }
    if (locked()) return;
    if (button === opener) {
      // Some browsers do not focus buttons activated by touch or mouse.
      opener.focus({ preventScroll: true });
      dialog.showModal();
    } else if (button.parentElement.matches(strip)) {
      stop?.();
      select(Array.from(button.parentElement.children).indexOf(button));
    }
  }

  bindKeys(root, move, signal);
  root.addEventListener('click', click, { signal });
  bindSwipe(root, move, signal);
  return () => {
    disconnect();
    controller.abort();
  };
}

function showImage(view, index) {
  const buttons = view.querySelector(strip).children;
  const item = buttons[index];
  const preview = item.querySelector('img');
  const image = view.querySelector(frame + ' img');
  image.alt = preview.alt;
  image.src = item.dataset.src || preview.src;
  const status = view.querySelector('[role="status"]');
  status.firstElementChild.textContent = item.getAttribute('aria-label') || preview.alt;
  status.lastElementChild.textContent = `${index + 1} / ${buttons.length}`;
  Array.from(buttons).forEach((button, i) => {
    button.tabIndex = i === index ? 0 : -1;
    if (i === index) button.setAttribute('aria-current', 'true');
    else button.removeAttribute('aria-current');
  });
}

export function connectImageGallery(root) {
  const view = root.querySelector('.s2g-image-gallery-view');
  const enlarged = view.cloneNode(true);
  enlarged.querySelector('[aria-haspopup="dialog"]').remove();
  root.querySelector('dialog').append(enlarged);
  function select(index) {
    showImage(view, index);
    showImage(enlarged, index);
  }
  select(0);
  const disconnect = bindImageGallery(root, select);
  return () => {
    disconnect();
    enlarged.remove();
  };
}
