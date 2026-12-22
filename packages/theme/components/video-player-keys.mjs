const native = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End']);

/* Shortcuts apply only while focus is inside the player. */
export function connectKeys(root, video, controls) {
  const { parts, playback, sound, tracks, stage, toggle, speeds, signal } = controls;
  const seekBy = (seconds) => () => playback.seekTo(video.currentTime + seconds);
  const speedBy = (step) => () => {
    const next = speeds[speeds.indexOf(video.playbackRate) + step];
    if (next) video.playbackRate = next;
  };
  const actions = {
    k: toggle,
    ' ': toggle,
    j: seekBy(-10),
    l: seekBy(10),
    ArrowLeft: seekBy(-5),
    ArrowRight: seekBy(5),
    Home: () => playback.seekTo(0),
    End: () => playback.seekTo(playback.duration()),
    f: stage.toggleFullscreen,
    '<': speedBy(-1),
    '>': speedBy(1),
    c: () => tracks.captions().length && stage.announce(captionText()),
    ...(sound && {
      m: sound.toggle,
      ArrowUp: () => sound.change(0.1),
      ArrowDown: () => sound.change(-0.1),
    }),
  };

  function captionText() {
    tracks.toggle();
    return parts.captions.button.getAttribute('aria-label');
  }

  function press(event) {
    const { key, target } = event;
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    if (target.closest('[role="menu"]')) return;
    if (key === ' ' && target.closest('button')) return;
    if (target === parts.volume && native.has(key)) return;
    const onTimeline = target === parts.seek;
    const steps = { ArrowUp: seekBy(5), ArrowDown: seekBy(-5) };
    const pages = { PageUp: seekBy(30), PageDown: seekBy(-30) };
    const action = (onTimeline && { ...steps, ...pages }[key]) || actions[key.toLowerCase()];
    const run = action ?? actions[key];
    if (!run) return;
    event.preventDefault();
    if (!event.repeat || key.startsWith('Arrow') || key.startsWith('Page')) run();
  }

  root.addEventListener('keydown', press, { signal });
}
