const rule = 'var(--s2g-border-width) solid var(--s2g-border)';
const quiet = 'color: var(--s2g-text-secondary); font-size: var(--s2g-font-size-sm);';
const focus = `
    outline: var(--s2g-focus-width) solid var(--s2g-accent-text);
    outline-offset: var(--s2g-focus-offset);`;

const frame = `
  .burl {
    container: burl / inline-size;
    position: relative;
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    block-size: var(--burl-height, clamp(20rem, 100dvh - 6rem, 60rem));
    overflow: clip;
    border: ${rule};
    background: var(--s2g-page);
  }
  :where(.burl) :is(p, ul) {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .burl-pages,
  .burl-desk {
    flex: 1;
    min-block-size: 0;
    display: flex;
    flex-direction: column;
  }
  .burl-problem {
    flex: none;
  }
  .burl-problem > .s2g-notice {
    border-width: 0 0 var(--s2g-border-width);
    border-radius: 0;
  }
  .burl-problem .s2g-notice-body {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--s2g-space-2) var(--s2g-space-4);
  }
  .burl-toast {
    position: absolute;
    z-index: 5;
    inset-block-end: calc(var(--s2g-space-3) + env(safe-area-inset-bottom, 0px));
    inset-inline: var(--s2g-space-2);
    max-inline-size: 26rem;
    margin-inline: auto;
  }
  .burl:has(.burl-desk[data-tools='bottom']) .burl-toast {
    inset-block-end: 4.75rem;
  }
`;

const overview = `
  .burl-table {
    flex: 1;
    min-block-size: 0;
    overflow: auto;
    overscroll-behavior: contain;
    padding: var(--s2g-space-4) max(var(--s2g-space-4), 3cqi) var(--s2g-space-12);
    background: var(--s2g-surface-sunken);
  }
  .burl-table:focus-visible {
    ${focus}
    outline-offset: calc(-1 * var(--s2g-focus-width));
  }
  .burl-about {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--s2g-space-3) var(--s2g-space-6);
    margin-block-end: var(--s2g-space-5);
  }
  .burl-about > p {
    flex: 1 1 15rem;
    max-inline-size: 60ch;
    color: var(--s2g-text-secondary);
  }
  .burl-empty {
    display: grid;
    justify-items: start;
    gap: var(--s2g-space-4);
  }
  .burl-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, max(8rem, 21cqi)), 1fr));
    gap: var(--s2g-space-6) var(--s2g-space-4);
    align-items: end;
  }
  .burl-grid > li {
    position: relative;
    min-inline-size: 0;
  }
  .burl-open {
    display: grid;
    inline-size: 100%;
    padding: 0;
    border: 0;
    border-radius: var(--s2g-radius-xs);
    background: none;
    color: inherit;
    font: inherit;
    text-align: start;
    cursor: pointer;
  }
  .burl-open > span:nth-child(2) {
    margin-block-start: var(--s2g-space-2);
    padding-inline-end: 2.75rem;
    font-weight: var(--s2g-weight-semibold);
    line-height: var(--s2g-line-height-tight);
    overflow-wrap: anywhere;
  }
  .burl-open > time {
    ${quiet}
    margin-block-start: var(--s2g-space-1);
  }
  .burl-open:focus-visible {
    ${focus}
  }
  .burl-more {
    position: absolute;
    inset-block-end: 0;
    inset-inline-end: 0;
  }
  .burl-more > .s2g-button {
    padding: 0;
    inline-size: var(--s2g-control-height);
    border-color: transparent;
    background: transparent;
  }
  .burl-picture {
    position: relative;
    display: block;
    overflow: clip;
    outline: var(--s2g-border-width) solid var(--s2g-border);
  }
  .burl-picture > canvas {
    position: relative;
  }
  @media (hover: hover) {
    .burl-open:hover > .burl-picture {
      outline-color: var(--s2g-text-secondary);
    }
  }
  .burl-sort {
    display: flex;
    align-items: center;
    gap: var(--s2g-space-3);
  }
  .burl-sort > .burl-picture {
    inline-size: 3.25rem;
    flex: none;
  }
  .burl-sheet {
    position: absolute;
    inset: 0;
  }
  .burl-sheet > :is(svg, img) {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
  }
  .burl-sheet > img {
    max-inline-size: none;
    object-fit: fill;
  }
  .burl-sheet > p {
    position: absolute;
    inset: 0;
    display: grid;
    place-content: center;
    padding: 10%;
    color: #221c1d;
    font-size: 1.75rem;
    text-align: center;
  }
  .burl-picture .burl-sheet > p {
    display: none;
  }
`;

const desk = `
  .burl-desk {
    position: relative;
  }
  .burl-canvas {
    flex: 1;
    display: flex;
    min-block-size: 0;
    border: 0;
    border-radius: 0;
    --s2g-zoomable-canvas-height: 100%;
  }
  .burl-canvas > .s2g-zoomable-canvas-viewport {
    flex: 1;
    min-inline-size: 0;
  }
  .burl-desk .burl-sheet {
    outline: calc(1px / var(--s2g-zoomable-canvas-scale, 1)) solid var(--s2g-border-control);
  }
  .burl-desk .s2g-mobile-app-bar-actions {
    flex-wrap: nowrap;
  }
  .burl-desk .s2g-mobile-app-bar-actions .s2g-button:not([popover] *) {
    inline-size: var(--s2g-space-12);
    min-block-size: var(--s2g-space-12);
    padding: 0;
    border-color: transparent;
    background: transparent;
  }
  .burl-desk .s2g-mobile-app-bar-actions .s2g-button:not([popover] *) svg {
    inline-size: 1.375rem;
    block-size: 1.375rem;
  }
  .burl-dock {
    position: absolute;
    z-index: 2;
  }
  .burl-desk[data-tools='bottom'] .burl-dock {
    --s2g-drawing-tools-size: min(2.75rem, (100cqi - 3.25rem) / 7);
    inset-block-end: calc(var(--s2g-space-2) + env(safe-area-inset-bottom, 0px));
    inset-inline: 0;
    margin-inline: auto;
  }
  .burl-desk[data-tools='bottom'] .burl-canvas > .s2g-status-bar {
    inset-block-end: 4.25rem;
  }
  .burl-desk:not([data-tools='bottom']) .burl-dock {
    inset-block: 3.5rem 0.25rem;
    block-size: fit-content;
    margin-block: auto;
  }
  .burl-desk[data-tools='left'] .burl-dock {
    left: calc(var(--s2g-space-2) + env(safe-area-inset-left, 0px));
  }
  .burl-desk[data-tools='right'] .burl-dock {
    right: calc(var(--s2g-space-2) + env(safe-area-inset-right, 0px));
  }
  .burl-desk[data-tools='right'] .burl-canvas > .s2g-status-bar {
    inset-inline: var(--s2g-space-2) auto;
  }
  .burl-desk[data-busy] :is(.burl-dock, .burl-canvas > .s2g-status-bar) {
    opacity: 0;
    pointer-events: none;
  }
  @media (prefers-reduced-motion: no-preference) {
    .burl-dock,
    .burl-canvas > .s2g-status-bar,
    .burl-desk > .s2g-mobile-app-bar {
      transition: opacity var(--s2g-motion-duration-fast) var(--s2g-motion-easing);
    }
  }
  /* A phone on its side gives the bar's height to the page and keeps only its corners. */
  @media (height < 30rem) {
    .burl {
      --burl-height: 100dvh;
    }
    .burl-desk:not([data-tools='bottom']) > .s2g-mobile-app-bar {
      position: absolute;
      z-index: 2;
      inset: 0 0 auto;
      border: 0;
      background: none;
      pointer-events: none;
    }
    .burl-desk:not([data-tools='bottom']) > .s2g-mobile-app-bar :is(button, a, [popover]) {
      pointer-events: auto;
    }
    .burl-desk:not([data-tools='bottom']) .s2g-mobile-app-bar-title {
      visibility: hidden;
    }
    .burl-desk:not([data-tools='bottom']) .burl-dock {
      --s2g-drawing-tools-size: min(2.75rem, (100dvh - 4.75rem) / 7);
      inset-block: 3.25rem 0.25rem;
    }
    .burl-desk[data-tools='right'] .burl-dock {
      inset-block: 3.25rem 0.25rem;
    }
    .burl-desk[data-busy] > .s2g-mobile-app-bar {
      opacity: 0;
    }
  }
  .burl-layers {
    --s2g-popover-width: 18rem;
  }
  .burl-layers .s2g-layer-list canvas {
    background: #fff;
  }
  .burl-layer-actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--s2g-space-2);
  }
  .burl-layer-actions svg,
  .burl-new svg {
    inline-size: 1.25rem;
    block-size: 1.25rem;
  }
`;

const creation = `
  .burl-new {
    display: grid;
    gap: var(--s2g-space-3);
  }
  .burl-new > p {
    ${quiet}
    margin: 0;
  }
  .burl-new > p[role='alert'] {
    color: var(--s2g-danger-text);
  }
  .burl-new > p:empty {
    display: none;
  }
  .burl-new-row {
    display: grid;
    gap: var(--s2g-space-3);
  }
  .burl-papers {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: var(--s2g-space-3);
    margin: 0;
    padding: 0;
    border: 0;
  }
  .burl-papers > legend {
    padding: 0;
    margin-block-end: var(--s2g-space-2);
    font-weight: var(--s2g-weight-semibold);
  }
  .burl-papers > label {
    position: relative;
    display: grid;
    gap: var(--s2g-space-1);
    text-align: center;
    cursor: pointer;
  }
  .burl-papers input {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    margin: 0;
    opacity: 0;
    cursor: inherit;
  }
  .burl-papers svg {
    inline-size: 100%;
    block-size: auto;
    outline: var(--s2g-border-width) solid var(--s2g-border-control);
    border-radius: var(--s2g-radius-xs);
  }
  .burl-papers input:checked + svg {
    outline: 3px solid var(--s2g-accent-text);
    outline-offset: 2px;
  }
  .burl-papers input:checked ~ span {
    font-weight: var(--s2g-weight-semibold);
  }
  .burl-papers input:focus-visible + svg {
    outline: 3px solid var(--s2g-accent-text);
    outline-offset: 5px;
  }
`;

export const burlStyles = frame + overview + desk + creation;
