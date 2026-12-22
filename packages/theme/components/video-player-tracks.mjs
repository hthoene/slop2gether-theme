/* Reads captions and chapters from the video's own text tracks and shows captions in `box`. */
export function connectTracks(video, box, { onChange, signal }) {
  const doc = video.ownerDocument;
  let selected;
  let recent;
  let started = false;
  let native = false;

  const api = {
    captions: () => all().filter(({ kind }) => kind === 'captions' || kind === 'subtitles'),
    chapters() {
      const track = all().find(({ kind }) => kind === 'chapters');
      return Array.from(track?.cues ?? [], ({ startTime, text }) => ({ start: startTime, text }));
    },
    select,
    selected: () => selected,
    toggle: () => select(selected ? undefined : preferred()),
  };
  const report = () => onChange(api);
  const all = () => [...video.textTracks];

  function show() {
    const cues = selected && started && !native ? [...(selected.activeCues ?? [])] : [];
    box.lang = selected?.language ?? '';
    box.replaceChildren(
      ...cues.map((cue) => {
        const line = doc.createElement('span');
        line.append(cue.getCueAsHTML());
        return line;
      }),
    );
  }

  /* Hidden tracks still load their cues. The browser would draw a showing track itself. */
  function apply() {
    const mode = native ? 'showing' : 'hidden';
    for (const track of all()) {
      const wanted = track === selected ? mode : track.kind === 'chapters' ? 'hidden' : 'disabled';
      if (track.kind !== 'metadata' && track.mode !== wanted) track.mode = wanted;
    }
  }

  function select(track) {
    selected = track;
    recent = track ?? recent;
    apply();
    show();
    report();
  }

  function sync() {
    if (!native) {
      const showing = api.captions().find(({ mode }) => mode === 'showing');
      if (showing) return select(showing);
    }
    if (selected && !all().includes(selected)) return select(undefined);
    apply();
    report();
  }

  function preferred() {
    const available = api.captions();
    if (available.includes(recent)) return recent;
    const language = doc.defaultView.navigator.language.split('-')[0];
    return available.find((track) => track.language.split('-')[0] === language) ?? available[0];
  }

  function watch() {
    for (const element of video.querySelectorAll('track')) {
      element.addEventListener('load', report, { signal });
      element.track.addEventListener('cuechange', show, { signal });
    }
    sync();
  }

  function start() {
    if (started) return;
    started = true;
    show();
  }

  function setNative(value) {
    native = value;
    apply();
    show();
  }

  video.textTracks.addEventListener('addtrack', watch, { signal });
  video.textTracks.addEventListener('removetrack', sync, { signal });
  video.textTracks.addEventListener('change', sync, { signal });
  video.addEventListener('play', start, { signal });
  video.addEventListener('seeking', start, { signal });
  // An iPhone plays full screen in its own player, which can only draw the browser's captions.
  video.addEventListener('webkitbeginfullscreen', () => setNative(true), { signal });
  video.addEventListener('webkitendfullscreen', () => setNative(false), { signal });
  signal.addEventListener('abort', () => {
    if (selected) selected.mode = 'showing';
  });
  watch();

  return api;
}
