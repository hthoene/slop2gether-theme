const rule = 'var(--s2g-border-width) solid var(--s2g-border)';
const quiet = 'color: var(--s2g-text-secondary);';

const demo = `
  .wall-stage { container-type: inline-size; display: grid; gap: var(--s2g-space-5); }
  :where(.wall-stage) :is(p, h4, ul, ol) { margin: 0; }
  :where(.wall-stage) :is(ul, ol) { padding: 0; list-style: none; }
  .wall-demo {
    display: grid;
    gap: var(--s2g-space-4);
    padding: var(--s2g-space-4);
    border: var(--s2g-border-width) dashed var(--s2g-border-control);
    border-radius: var(--s2g-radius-md);
  }
  .wall-demo > div, .wall-demo-more > div {
    display: grid;
    gap: var(--s2g-space-2);
    align-content: start;
    min-inline-size: 0;
  }
  .wall-demo p { ${quiet} font-size: var(--s2g-font-size-sm); }
  .wall-demo label:has(> .s2g-switch) {
    display: flex;
    align-items: center;
    gap: var(--s2g-space-3);
    min-block-size: var(--s2g-control-height);
    cursor: pointer;
  }
  .wall-demo-more { display: grid; gap: var(--s2g-space-2); }
  .wall-demo-actions { display: flex; flex-wrap: wrap; gap: var(--s2g-space-2); }
  .wall-demo[data-wide] {
    grid-template-columns: 17rem 14rem minmax(0, 1fr);
    column-gap: var(--s2g-space-6);
  }
  .wall-demo[data-wide] > div:first-child { grid-column: 1 / -1; }
`;

const frame = `
  .wall-app {
    --s2g-mobile-navigation-height: 100%;
    position: relative;
    container-type: inline-size;
    box-sizing: border-box;
    inline-size: 100%;
    max-inline-size: 30rem;
    margin-inline: auto;
    border: ${rule};
    background: var(--s2g-page);
    display: flex;
    flex-direction: column;
    block-size: clamp(30rem, 100dvh - 6rem, 48rem);
    overflow: hidden;
  }
  .wall-app > :not(.wall-toast) { flex: 1; min-block-size: 0; }
  @container (width >= 52rem) {
    .wall-app { max-inline-size: none; }
  }
  .wall-panes {
    display: grid;
    grid-template-columns: minmax(22rem, 5fr) minmax(0, 8fr);
  }
  .wall-panes > div {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr);
    min-inline-size: 0;
    min-block-size: 0;
  }
  .wall-panes > div + div { border-inline-start: ${rule}; }
  .wall-panes > div > div { overflow: auto; }
  .wall-panes > div > div:focus-visible {
    outline: var(--s2g-focus-width) solid var(--s2g-accent-text);
    outline-offset: calc(-1 * var(--s2g-focus-width));
  }
  .wall-root > .s2g-sync-summary, .s2g-mobile-navigation-body > .s2g-sync-summary {
    position: sticky;
    inset-block-start: 0;
    z-index: 3;
  }
  /* The message takes its own row, so it never covers a button. */
  .wall-toast { flex: none; border-width: var(--s2g-border-width) 0 0; border-radius: 0; }
  .wall-toast[data-open='false'] { position: absolute; inset: auto 0 0; }
  .wall-quiet { ${quiet} }
`;

const list = `
  .wall-list { padding-block-end: var(--s2g-space-12); }
  .wall-section { padding-block-start: var(--s2g-space-5); }
  .wall-heading, .wall-ends {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: baseline;
    column-gap: var(--s2g-space-3);
    padding-inline: var(--s2g-space-4);
  }
  .wall-heading > h4 { font-size: var(--s2g-font-size-lg); font-weight: var(--s2g-weight-semibold); }
  .wall-heading > span, .wall-ends { ${quiet} font-variant-numeric: tabular-nums; }
  .wall-ends { font-size: var(--s2g-font-size-sm); }
  .wall-strip { display: block; inline-size: 100%; block-size: auto; }
  .wall-section > .wall-strip {
    box-sizing: border-box;
    padding-inline: var(--s2g-space-4);
    margin-block-start: var(--s2g-space-2);
  }
  .wall-stones { fill: color-mix(in srgb, var(--s2g-text) 34%, var(--s2g-page)); }
  .wall-ground { stroke: var(--s2g-border-control); }
  .wall-hurdle { stroke: var(--s2g-text); stroke-width: 1.4; fill: none; }
  .wall-mark { fill: var(--s2g-text); }
  .wall-section > ul { margin-block-start: var(--s2g-space-2); }
  .wall-section li + li { border-block-start: ${rule}; }
  .wall-row {
    display: flex;
    align-items: flex-start;
    gap: var(--s2g-space-3);
    box-sizing: border-box;
    inline-size: 100%;
    padding: var(--s2g-space-3) var(--s2g-space-4);
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: start;
    cursor: pointer;
  }
  @media (prefers-reduced-motion: no-preference) {
    .wall-row { transition: background-color var(--s2g-motion-duration-fast) var(--s2g-motion-easing); }
  }
  @media (hover: hover) {
    .wall-row:hover { background: var(--s2g-surface-sunken); }
  }
  .wall-row:active, .wall-row[aria-current] { background: var(--s2g-accent-soft); }
  .wall-row:focus-visible {
    outline: var(--s2g-focus-width) solid var(--s2g-accent-text);
    outline-offset: calc(-1 * var(--s2g-focus-width));
  }
  .wall-metres {
    flex: none;
    inline-size: 3.5rem;
    font-weight: var(--s2g-weight-semibold);
    font-variant-numeric: tabular-nums;
  }
  .wall-facts { flex: 1; display: grid; justify-items: start; min-inline-size: 0; }
  .wall-facts > span { max-inline-size: 100%; }
  .wall-excerpt { ${quiet} overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .wall-facts > .s2g-sync-status { margin-block-start: var(--s2g-space-1); }
  .wall-row > img { flex: none; inline-size: 4.5rem; block-size: 3.375rem; object-fit: cover; }
  .wall-unfinished {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s2g-space-3);
    padding: var(--s2g-space-3) var(--s2g-space-4);
    border-block-end: ${rule};
  }
  .wall-unfinished > span { display: grid; min-inline-size: 0; }
  .wall-unfinished strong, .wall-change strong { font-weight: var(--s2g-weight-semibold); }
`;

const screens = `
  .wall-screen {
    box-sizing: border-box;
    display: grid;
    gap: var(--s2g-space-4);
    align-content: start;
    padding: var(--s2g-space-4) var(--s2g-space-4) var(--s2g-space-12);
  }
  .wall-screen > :not(.wall-footer) { box-sizing: border-box; inline-size: 100%; max-inline-size: 44rem; }
  .wall-picture { display: block; inline-size: 100%; max-block-size: 17rem; object-fit: cover; }
  .wall-picture-field > div { display: flex; flex-wrap: wrap; gap: var(--s2g-space-2); }
  .wall-error, .wall-order {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--s2g-space-2) var(--s2g-space-3);
  }
  .wall-error > p, .wall-order > p { flex: 1 1 12rem; }
  .wall-order { min-block-size: var(--s2g-control-height); margin-block: calc(-1 * var(--s2g-space-2)); }
  .wall-full { display: grid; gap: var(--s2g-space-2); justify-items: start; }
  .wall-form { display: flex; flex-direction: column; min-block-size: 100%; padding-block-end: 0; }
  .wall-form > .wall-footer { margin-block-start: auto; }
  .wall-pair { display: grid; gap: var(--s2g-space-4); }
  @container (width >= 26rem) {
    .wall-pair { grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; }
  }
  .wall-picture-field { display: grid; gap: var(--s2g-space-2); }
  .wall-picture-field > strong { font-weight: var(--s2g-weight-medium); }
  .wall-picture-field > img { max-inline-size: 100%; max-block-size: 14rem; }
  .wall-picture-field > [role='status'] { color: var(--s2g-danger); }
  .wall-footer {
    position: sticky;
    inset-block-end: 0;
    z-index: 2;
    display: flex;
    justify-content: flex-end;
    gap: var(--s2g-space-2);
    margin-inline: calc(-1 * var(--s2g-space-4));
    padding: var(--s2g-space-3) var(--s2g-space-4);
    padding-inline-end: max(var(--s2g-space-4), 100% - 44rem + var(--s2g-space-4));
    border-block-start: ${rule};
    background: var(--s2g-page);
  }
  .wall-changes, .wall-decisions { border-block-start: ${rule}; }
  .wall-change {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--s2g-space-2) var(--s2g-space-3);
    padding-block: var(--s2g-space-3);
    border-block-end: ${rule};
  }
  .wall-change > div { flex: 1 1 11rem; display: grid; justify-items: start; min-inline-size: 0; }
  .wall-change > div > span:not(.s2g-sync-status) { ${quiet} }
  .wall-decisions { border: 0; margin-block-start: var(--s2g-space-4); }
  .wall-decisions > h4 { font-size: inherit; font-weight: var(--s2g-weight-semibold); }
  .wall-conflict > p, .wall-conflict > .s2g-notice { margin: var(--s2g-space-4) var(--s2g-space-3) var(--s2g-space-2); }
`;

export const wallStyles = demo + frame + list + screens;
