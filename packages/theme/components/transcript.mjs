import { createHighlightMatcher } from './highlight.mjs';
import { findTexts } from './language.mjs';
import { mediaClock } from './media-clock.mjs';

export const transcriptTexts = {
  jump: (time) => `Go to ${time}`,
  search: 'Search transcript',
  clear: 'Clear search',
  matches: (current, total) => `${current} of ${total}`,
  noMatches: 'No matches',
  previous: 'Previous match',
  next: 'Next match',
  follow: 'Follow along',
};

const scrollKeys = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '];

function buildTools(doc, labels) {
  const tools = doc.createElement('div');
  tools.dataset.tools = '';
  tools.innerHTML = `
    <div class="s2g-search-field">
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor"
        stroke-width="1.5"><circle cx="7" cy="7" r="5" /><path d="m11 11 3.5 3.5" /></svg>
      <input class="s2g-text-field" type="search" placeholder=" " autocomplete="off" />
      <button type="button"><svg aria-hidden="true" viewBox="0 0 16 16" fill="none"
        stroke="currentColor" stroke-width="1.75" stroke-linecap="round"
        ><path d="M4 4l8 8M12 4l-8 8" /></svg></button>
    </div>
    <button class="s2g-button" type="button" data-follow><svg aria-hidden="true"
      viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"
      stroke-linecap="round" stroke-linejoin="round"
      ><path d="M2.5 3.5h11M2.5 12.5h11M2.5 8h5.5M13.5 8H11m1.3-1.6L10.7 8l1.6 1.6" /></svg></button>
    <span role="status"></span>
    <button class="s2g-button s2g-icon-button" type="button" data-step="-1"><span
      aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor"
      stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"
      ><path d="m4 10 4-4 4 4" /></svg></span></button>
    <button class="s2g-button s2g-icon-button" type="button" data-step="1"><span
      aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor"
      stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"
      ><path d="m4 6 4 4 4-4" /></svg></span></button>`;
  const find = (selector) => tools.querySelector(selector);
  const input = find('input');
  const [previous, next] = tools.querySelectorAll('[data-step]');
  const clear = find('.s2g-search-field > button');
  const follow = find('[data-follow]');
  input.setAttribute('aria-label', labels.search);
  input.placeholder = labels.search;
  clear.setAttribute('aria-label', labels.clear);
  previous.setAttribute('aria-label', labels.previous);
  next.setAttribute('aria-label', labels.next);
  follow.append(labels.follow);
  return { tools, input, clear, follow, previous, next, status: find('[role="status"]') };
}

/* Paints matches without touching the text, so frameworks keep control of their nodes. */
function sharedHighlight(win, name) {
  if (!win.CSS.highlights || !win.Highlight) return { add() {}, delete() {} };
  if (!win.CSS.highlights.has(name)) win.CSS.highlights.set(name, new win.Highlight());
  return win.CSS.highlights.get(name);
}

function connectSearch(root, region, parts, labels, { rows, reveal, onChange, signal }) {
  const win = root.ownerDocument.defaultView;
  const paint = sharedHighlight(win, 's2g-transcript');
  const { input, clear, previous, next, status, tools } = parts;
  let ranges = [];
  let matches = [];
  let current = -1;

  function mark() {
    for (const row of rows()) row.toggleAttribute('data-match', row === matches[current]);
    const found = matches.length ? labels.matches(current + 1, matches.length) : labels.noMatches;
    const message = input.value.trim() ? found : '';
    if (status.textContent !== message) status.textContent = message;
    previous.disabled = next.disabled = !matches.length;
  }

  function collect(row, matcher) {
    const walker = root.ownerDocument.createTreeWalker(row.querySelector('p'), 4);
    let found = false;
    while (walker.nextNode()) {
      let offset = 0;
      for (const { text, match } of matcher.split(walker.currentNode.data)) {
        if (match) {
          const range = new win.Range();
          range.setStart(walker.currentNode, offset);
          range.setEnd(walker.currentNode, offset + text.length);
          ranges.push(range);
          found = true;
        }
        offset += text.length;
      }
    }
    return found;
  }

  function search({ keep = false } = {}) {
    const query = input.value.trim();
    for (const range of ranges) paint.delete(range);
    ranges = [];
    const matcher = createHighlightMatcher(query, { ignoreAccents: true });
    matches = query ? rows().filter((row) => collect(row, matcher)) : [];
    for (const range of ranges) paint.add(range);
    const top = region.getBoundingClientRect().top;
    const visible = matches.findIndex((row) => row.getBoundingClientRect().bottom > top);
    if (!keep) current = matches.length ? Math.max(0, visible) : -1;
    else current = Math.min(current, matches.length - 1);
    tools.toggleAttribute('data-searching', !!query);
    mark();
    if (!keep && matches.length) reveal(matches[current]);
    onChange();
  }

  function step(by) {
    if (!matches.length) return;
    current = (current + by + matches.length) % matches.length;
    mark();
    reveal(matches[current]);
  }

  function reset() {
    input.value = '';
    search();
    input.focus({ preventScroll: true });
  }

  input.addEventListener('input', () => search(), { signal });
  input.addEventListener(
    'keydown',
    (event) => {
      if (event.isComposing) return;
      if (event.key === 'Enter') step(event.shiftKey ? -1 : 1);
      else if (event.key === 'Escape' && input.value) reset();
      else return;
      event.preventDefault();
    },
    { signal },
  );
  clear.addEventListener('click', reset, { signal });
  previous.addEventListener('click', () => step(-1), { signal });
  next.addEventListener('click', () => step(1), { signal });
  signal.addEventListener('abort', () => ranges.forEach((range) => paint.delete(range)));
  mark();
  return { active: () => !!input.value.trim(), refresh: () => search({ keep: true }) };
}

function connectRows(region, media, labels, { rows, onJump, signal }) {
  const jumpTo = (row) => {
    media.currentTime = Number(row.dataset.start);
    onJump(row);
  };
  const button = (row) => row.querySelector('button');

  function select(row) {
    for (const item of rows()) button(item).tabIndex = item === row ? 0 : -1;
  }

  function refresh() {
    const last = Number(rows().at(-1)?.dataset.start ?? 0);
    for (const row of rows()) {
      const time = mediaClock(Number(row.dataset.start), last);
      button(row).disabled = false;
      button(row).setAttribute('aria-label', labels.jump(time));
    }
    select(rows()[0]);
  }

  region.addEventListener(
    'click',
    ({ target }) => {
      const row = target.closest('li[data-start]');
      if (!row || target.closest('a')) return;
      // Dragging across the text selects it for copying.
      const selection = region.ownerDocument.getSelection();
      if (!target.closest('button') && !selection.isCollapsed) return;
      select(row);
      jumpTo(row);
    },
    { signal },
  );
  region.addEventListener(
    'keydown',
    (event) => {
      const list = rows();
      const index = list.findIndex((row) => button(row) === event.target);
      const targets = {
        ArrowDown: list[index + 1],
        ArrowUp: list[index - 1],
        Home: list[0],
        End: list.at(-1),
      };
      if (index < 0 || !(event.key in targets)) return;
      event.preventDefault();
      const next = targets[event.key];
      if (!next) return;
      select(next);
      button(next).focus({ preventScroll: true });
      next.scrollIntoView({ block: 'nearest' });
    },
    { signal },
  );
  return { refresh, select, focused: () => region.contains(region.ownerDocument.activeElement) };
}

export function connectTranscript(root, media, { labels: custom, follow = true } = {}) {
  const labels = { ...findTexts(root, 'Transcript', transcriptTexts), ...custom };
  const doc = root.ownerDocument;
  const win = doc.defaultView;
  const events = new win.AbortController();
  const { signal } = events;
  const region = root.querySelector('[data-cues]');
  const parts = buildTools(doc, labels);
  const rows = () => [...region.querySelectorAll('li[data-start]')];
  const calm = win.matchMedia('(prefers-reduced-motion: reduce)');
  let following = follow;
  let current;

  /* Scrolls the transcript's own area. scrollIntoView would also move the page. */
  function reveal(row) {
    const box = row.getBoundingClientRect();
    const area = region.getBoundingClientRect();
    const top = region.scrollTop + box.top - area.top - (region.clientHeight - box.height) / 2;
    region.scrollTo({ top, behavior: calm.matches ? 'instant' : 'smooth' });
  }

  function showFollow() {
    const scrolls = region.scrollHeight > region.clientHeight + 1;
    parts.follow.hidden = !scrolls || search.active();
    parts.follow.setAttribute('aria-pressed', String(following));
  }

  function setFollowing(value) {
    following = value;
    showFollow();
    if (following && current && !search.active()) reveal(current);
  }

  function update(force) {
    const at = media.currentTime;
    const begun = at > 0 || !media.paused;
    const row = begun ? rows().findLast(({ dataset }) => Number(dataset.start) <= at + 0.05) : null;
    if (row === current && force !== true) return;
    current?.removeAttribute('aria-current');
    current = row;
    if (!row) return;
    row.setAttribute('aria-current', 'true');
    if (!list.focused()) list.select(row);
    if (following && !search.active()) reveal(row);
  }

  const search = connectSearch(root, region, parts, labels, {
    ...{ rows, reveal, signal },
    onChange: () => showFollow(),
  });
  const list = connectRows(region, media, labels, { rows, onJump: () => update(), signal });
  const release = () => following && setFollowing(false);
  region.addEventListener('wheel', release, { passive: true, signal });
  region.addEventListener('touchmove', release, { passive: true, signal });
  region.addEventListener('pointerdown', ({ target }) => target === region && release(), {
    signal,
  });
  region.addEventListener(
    'keydown',
    ({ key }) => {
      const onButton = doc.activeElement !== region;
      if (scrollKeys.includes(key) && !(onButton && key === ' ')) release();
    },
    { signal },
  );
  parts.follow.addEventListener('click', () => setFollowing(!following), { signal });
  for (const type of ['timeupdate', 'seeking', 'play']) {
    media.addEventListener(type, update, { signal });
  }
  const size = new win.ResizeObserver(showFollow);
  size.observe(region);
  root.prepend(parts.tools);
  root.dataset.connected = '';

  function refresh() {
    list.refresh();
    search.refresh();
    update(true);
    showFollow();
  }
  refresh();

  return {
    refresh,
    disconnect() {
      events.abort();
      size.disconnect();
      parts.tools.remove();
      delete root.dataset.connected;
      for (const row of rows()) {
        row.removeAttribute('aria-current');
        row.querySelector('button').disabled = true;
      }
    },
  };
}
