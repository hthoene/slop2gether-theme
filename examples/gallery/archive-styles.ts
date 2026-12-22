export const archiveStyles = `
.atlas-manager {
  --line: var(--s2g-border-width) solid var(--s2g-border);
  container: archive / inline-size;
  min-inline-size: 0;
  overflow-wrap: anywhere;
  border: var(--line);
  border-radius: var(--s2g-radius-md);
  background: var(--s2g-surface);

  & p { margin: 0; color: var(--s2g-text-secondary); }
  & strong { font-weight: var(--s2g-weight-semibold); }
  & .s2g-toolbar { border: none; padding: 0; }
}
.atlas-bar, .atlas-status, .atlas-search, .atlas-browser nav, .atlas-path, .atlas-path > span {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--s2g-space-2);
}
.atlas-bar, .atlas-status {
  justify-content: space-between;
  padding: var(--s2g-space-2) var(--s2g-space-3);
}
.atlas-bar {
  border-block-end: var(--line);
}
.atlas-search {
  flex: 1 1 27rem;
  justify-content: end;
  & .s2g-search-field { flex: 1 1 9rem; max-inline-size: 17rem; }
  & > .s2g-button { white-space: nowrap; }
}
.atlas-manager .atlas-threads {
  list-style: none;
  gap: 0;
  padding: 0;
  margin: 0;
  & li + li { border-block-start: var(--line); }
  & button {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: var(--s2g-space-1) var(--s2g-space-3);
    inline-size: 100%;
    padding: var(--s2g-space-3) var(--s2g-space-2);
    font: inherit;
    text-align: start;
    color: var(--s2g-text);
    overflow-wrap: anywhere;
    border: none;
    border-radius: var(--s2g-radius-sm);
    background: transparent;
    cursor: pointer;
    @media (prefers-reduced-motion: no-preference) {
      transition: background-color var(--s2g-motion-duration-fast) var(--s2g-motion-easing);
    }
    &:hover { background: var(--s2g-surface-sunken); }
    &:focus-visible {
      outline: var(--s2g-focus-width) solid var(--s2g-accent-text);
      outline-offset: calc(-1 * var(--s2g-focus-width));
    }
    & span { color: var(--s2g-text-secondary); }
    & span:last-child {
      grid-column: 1 / -1;
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      overflow: hidden;
    }
  }
}
.atlas-destination, .atlas-conflict > label {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--s2g-space-2);
}
.atlas-destination {
  justify-content: space-between;
  & strong { flex: 1 1 12rem; }
}
.atlas-conflict {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: start;
  gap: var(--s2g-space-2);
  border-block-start: var(--line);
  padding-block-start: var(--s2g-space-3);
  column-gap: var(--s2g-space-4);
  & .atlas-source {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: var(--s2g-space-1) var(--s2g-space-2);
    & svg { inline-size: 1.25rem; align-self: center; }
    & p { grid-column: 2; font-size: var(--s2g-font-size-sm); }
  }
  & .s2g-form-field { grid-column: 1 / -1; }
  & > label {
    min-block-size: var(--s2g-control-height);
    padding-inline: var(--s2g-space-1);
    cursor: pointer;
  }
}
.atlas-versions, .atlas-versions > :first-child {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--s2g-space-4);
  align-items: start;
}
.atlas-versions > :first-child {
  gap: var(--s2g-space-2);
}
.atlas-reviews {
  display: flex;
  gap: var(--s2g-space-2);
  flex-wrap: wrap;
  max-block-size: 10rem;
  overflow: auto;
  padding: var(--s2g-space-1);
}
@media (width >= 58rem) {
  .atlas-versions {
    grid-template-columns: 15rem minmax(0, 1fr);
    & > :first-child { padding-block-start: max(0px, (var(--s2g-control-height) - 1lh) / 2); }
  }
}
.atlas-body {
  display: grid;
  grid-template-columns: 22% minmax(0, 1fr) 25%;
  min-block-size: 31rem;
  @media (pointer: coarse) { min-block-size: 34rem; }
}
.atlas-tree, .atlas-inspector {
  padding: 0 var(--s2g-space-3) var(--s2g-space-4);
  & > strong {
    display: flex;
    align-items: center;
    min-block-size: calc(var(--s2g-control-height) + var(--s2g-space-3));
    color: var(--s2g-text-secondary);
  }
}
.atlas-tree { border-inline-end: var(--line); --s2g-tree-indent: var(--s2g-space-3); }
.atlas-inspector { border-inline-start: var(--line); }
.atlas-details {
  display: grid;
  gap: var(--s2g-space-3);
  & > strong { font-size: var(--s2g-font-size-lg); }
  & > svg { inline-size: 100%; border-radius: var(--s2g-radius-sm); }
}
.atlas-browser {
  container: files / inline-size;
  background: var(--s2g-page);
  padding: 0 var(--s2g-space-2) var(--s2g-space-3);
  & nav {
    padding: var(--s2g-space-1) var(--s2g-space-2);
    min-block-size: calc(var(--s2g-control-height) + var(--s2g-space-1));
    gap: var(--s2g-space-1);
    & > .s2g-button { display: none; }
    & .atlas-path { gap: var(--s2g-space-1); min-inline-size: 0; }
    & .atlas-path > span { flex-wrap: nowrap; gap: inherit; min-inline-size: 0; }
    & span [aria-hidden] { color: var(--s2g-text-muted); }
    & span button {
      font: inherit;
      color: var(--s2g-text-secondary);
      background: transparent;
      min-block-size: var(--s2g-control-height);
      cursor: pointer;
      border: none;
      padding: 0 var(--s2g-space-1);
      overflow-wrap: anywhere;
      &:hover { text-decoration: underline; }
    }
  }
  & ul { list-style: none; margin: 0; padding: 0; }
  & li, & .atlas-heading {
    display: grid;
    grid-template-columns: var(--s2g-control-height) minmax(0, 1fr);
    align-items: center;
    -webkit-user-select: none;
    user-select: none;
    padding-inline: var(--s2g-space-1);
  }
  & li {
    padding: var(--s2g-space-1);
    border-radius: var(--s2g-radius-sm);
    @media (prefers-reduced-motion: no-preference) {
      transition: background-color var(--s2g-motion-duration-fast) var(--s2g-motion-easing);
    }
    &:hover { background: var(--s2g-surface-raised); }
    &[data-selected=true] {
      background: var(--s2g-accent-soft);
      &:has(+ [data-selected=true]) { border-end-start-radius: 0; border-end-end-radius: 0; }
      & + [data-selected=true] { border-start-start-radius: 0; border-start-end-radius: 0; }
    }
    & .s2g-action-menu > .s2g-button:not(:hover,[aria-expanded=true]) {
      background: transparent;
      border-color: transparent;
    }
  }
  & [role=region] {
    max-block-size: clamp(16rem, 55dvh, 30rem);
    overflow: auto;
    scroll-padding-block-start: calc(var(--s2g-control-height) + var(--s2g-space-3));
  }
  & [role=region] > :is(p, .atlas-empty) { padding: var(--s2g-space-4); }
  & :is(nav button, .atlas-columns button, .atlas-entry, [role=region]):focus-visible {
    outline: var(--s2g-focus-width) solid var(--s2g-accent-text);
    outline-offset: var(--s2g-focus-offset);
  }
}
.atlas-browser .atlas-types {
  margin: 0 var(--s2g-space-2) var(--s2g-space-2);
  inline-size: fit-content;
}
.atlas-empty {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--s2g-space-2);
  & p { flex: 1 1 100%; }
}
.atlas-history {
  display: flex;
  gap: var(--s2g-space-1);
  margin-inline-end: var(--s2g-space-1);
  & .s2g-button {
    inline-size: var(--s2g-control-height);
    padding-inline: 0;
    &:dir(rtl) svg { transform: scaleX(-1); }
  }
}
.atlas-columns, .atlas-entry {
  display: grid;
  align-items: center;
  grid-template-columns: minmax(0, 1fr) 7rem 5rem;
  gap: var(--s2g-space-2);
  padding: var(--s2g-space-1) var(--s2g-space-2);
  color: var(--s2g-text-secondary);
  & > :last-child { text-align: end; }
}
.atlas-check {
  display: grid;
  place-items: center;
  min-block-size: var(--s2g-control-height);
  cursor: pointer;
}
.atlas-browser .atlas-heading {
  grid-template-columns: var(--s2g-control-height) minmax(0, 1fr) var(--s2g-control-height);
  position: sticky;
  inset-block-start: 0;
  z-index: 1;
  background: var(--s2g-page);
  margin-block-end: var(--s2g-space-1);
  padding-block: var(--s2g-space-1);
  border-block: var(--line);
  & .s2g-button {
    padding-inline: 0;
    inline-size: var(--s2g-control-height);
    background: transparent;
    border-color: transparent;
    &:hover { background: var(--s2g-surface-raised); }
  }
}
.atlas-columns {
  padding-block: 0;
  padding-inline-end: calc(2 * var(--s2g-space-2));
  font-size: var(--s2g-font-size-sm);
  & button {
    display: flex;
    align-items: center;
    justify-content: center;
    justify-self: start;
    gap: var(--s2g-space-1);
    min-block-size: var(--s2g-control-height);
    padding: 0 var(--s2g-space-1);
    margin-inline: calc(-1 * var(--s2g-space-1));
    background: transparent;
    border: none;
    border-radius: var(--s2g-radius-sm);
    color: inherit;
    font: inherit;
    cursor: pointer;
    & svg { inline-size: 0.875rem; }
    &:last-child { justify-self: end; flex-direction: row-reverse; }
    &[data-active=true], &:hover { color: var(--s2g-accent-text); }
    &[data-active=true] { font-weight: var(--s2g-weight-semibold); }
    &:hover { background: var(--s2g-accent-soft); }
    @media (prefers-reduced-motion: no-preference) {
      transition: background-color var(--s2g-motion-duration-fast) var(--s2g-motion-easing);
    }
  }
}
.atlas-entry {
  box-sizing: border-box;
  min-block-size: var(--s2g-control-height);
  inline-size: 100%;
  border: none;
  border-radius: var(--s2g-radius-sm);
  font: inherit;
  background: transparent;
  cursor: pointer;
  text-align: start;
  overflow-wrap: anywhere;
  & > span:first-child {
    display: flex;
    gap: var(--s2g-space-2);
    align-items: start;
    color: var(--s2g-text);
    font-weight: var(--s2g-weight-medium);
    & svg { flex: none; inline-size: 1.25rem; block-size: 1lh; }
    & small { display: block; color: var(--s2g-text-secondary); }
  }
}
.atlas-undo {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--s2g-space-2);
  padding: var(--s2g-space-2);
  border-block-start: var(--line);
  font-size: var(--s2g-font-size-sm);
  & > div { flex: 1 1 10rem; }
}
.atlas-status {
  border-block-start: var(--line);
  font-size: var(--s2g-font-size-sm);
  color: var(--s2g-text-secondary);
}
@container archive (width < 54rem) {
  .atlas-body { grid-template-columns: minmax(12rem, 28%) minmax(0, 1fr); }
  .atlas-inspector { display: none; }
}
@container archive (width < 40rem) {
  .atlas-body { display: block; min-block-size: 0; }
  .atlas-tree { display: none; }
  .atlas-browser nav > .s2g-button { display: inline-flex; }
  .atlas-bar .s2g-search-field { max-inline-size: none; }
}
@container archive (width < 29rem) {
  .atlas-bar .s2g-search-field { flex-basis: 100%; }
  .atlas-search > .s2g-button { flex: auto; }
}
@container archive (width < 32rem) {
  .atlas-manager .s2g-toolbar button > span { display: none; }
}
@container archive (width < 26rem) {
  .atlas-manager .s2g-toolbar [role=group] {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    flex: 1;
  }
  .atlas-manager .s2g-toolbar { flex: 1 1 100%; }
}
@container archive (width < 23rem) {
  .atlas-browser nav > .s2g-button {
    min-inline-size: var(--s2g-control-height);
    padding-inline: 0;
    & > span { display: none; }
  }
  .atlas-manager .s2g-toolbar button { padding-inline: var(--s2g-space-1); }
  .atlas-search > .s2g-button > svg { display: none; }
  .atlas-bar .s2g-search-field > svg { display: none; }
  .atlas-bar .s2g-search-field > input {
    padding-inline-start: var(--s2g-space-2);
    &:placeholder-shown { padding-inline-end: var(--s2g-space-2); }
  }
}
@container archive (width < 17rem) {
  .atlas-search > .s2g-button { inline-size: 100%; }
  .atlas-browser li .s2g-context-menu { gap: 0; }
  .atlas-entry > span:first-child > svg { display: none; }
  .atlas-entry, .atlas-columns { padding-inline: 0; }
}
@container files (width < 33rem) {
  .atlas-columns {
    display: flex;
    justify-content: space-between;
    padding-inline: var(--s2g-space-1);
  }
  .atlas-entry {
    grid-template-columns: minmax(0, 1fr) auto;
    row-gap: var(--s2g-space-1);
    & > span:first-child { grid-column: 1 / -1; }
    & > time, & > span:last-child { font-size: var(--s2g-font-size-sm); }
  }
}
@container files (width < 23rem) {
  .atlas-browser .atlas-types {
    inline-size: auto;
    margin-inline: var(--s2g-space-1);
    & > label { padding-inline: var(--s2g-space-1); }
  }
}
@container files (width < 18rem) {
  .atlas-browser .atlas-types {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@container files (width < 19rem) {
  .atlas-columns {
    gap: 0;
    & button {
      gap: 0;
      padding: 0;
      margin: 0;
      & svg { inline-size: 0.75rem; }
    }
  }
}
@container files (width < 17rem) {
  .atlas-browser li {
    grid-template-columns: 2.25rem minmax(0, 1fr);
    & .s2g-action-menu > .s2g-button[aria-label] { min-inline-size: 2.25rem; }
  }
  .atlas-browser .atlas-heading {
    grid-template-columns: 2.25rem minmax(0, 1fr) 2.25rem;
    & .s2g-button { inline-size: 100%; }
  }
  .atlas-columns { padding: 0; }
}
`;
