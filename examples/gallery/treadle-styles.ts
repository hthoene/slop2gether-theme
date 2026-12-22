export const treadleStyles = `
  .treadle { container: treadle / inline-size; }
  .treadle-window {
    display: grid;
    grid-template: auto minmax(0, 1fr) auto / minmax(0, 1fr);
    position: relative;
    block-size: clamp(34rem, 92svh, 62rem);
    box-sizing: border-box;
    border: var(--s2g-border-width) solid var(--s2g-border);
    border-radius: var(--s2g-radius-md);
    background: var(--s2g-page);
    overflow: clip;
  }
  .treadle :is(h3, h4, p, ul) { margin: 0; }
  .treadle-areas { display: none; }
  .treadle-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  .treadle h3 { font-size: inherit; font-weight: var(--s2g-weight-semibold); }

  .treadle-header {
    display: flex;
    align-items: center;
    gap: var(--s2g-space-2);
    padding: var(--s2g-space-1) var(--s2g-space-2) var(--s2g-space-1) var(--s2g-space-4);
    border-block-end: var(--s2g-border-width) solid var(--s2g-border);
    background: var(--s2g-surface);
  }
  .treadle-header > strong { font-weight: var(--s2g-weight-semibold); white-space: nowrap; }
  .treadle-header > .s2g-menu-bar {
    --s2g-menu-bar-background: transparent;
    flex: 1;
    min-inline-size: 0;
    border: 0;
  }
  .treadle-header > .s2g-icon-button,
  .treadle-result > header > .s2g-icon-button:not([aria-pressed='true']) {
    border-color: transparent;
    background: none;
  }

  .treadle-panes, .treadle-panes .s2g-resizable-panels {
    --s2g-panels-height: 100%;
    --s2g-panels-stacked-height: 100%;
    --s2g-panel-divider-size: 1px;
    position: relative;
    min-block-size: 0;
  }
  .treadle-panes [aria-valuenow]:not(:hover, :focus-visible, :active)::after { opacity: 0; }
  .treadle-panes > [role='group'], .treadle-panes .s2g-resizable-panels > [role='group'] {
    overflow: hidden;
  }

  .treadle-files {
    position: relative;
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    block-size: 100%;
    background: var(--s2g-surface);
  }
  .treadle-find { display: flex; gap: var(--s2g-space-1); padding: var(--s2g-space-2); }
  /* Leave room for the menu of the tree. */
  .treadle-find:has(~ .treadle-tree) {
    padding-inline-end: calc(var(--s2g-control-height) + var(--s2g-space-1));
  }
  .treadle-find > .s2g-search-field { flex: 1; min-inline-size: 0; }
  .treadle-find > .s2g-icon-button { flex: none; border-color: transparent; background: none; }
  .treadle-count {
    padding: 0 var(--s2g-space-4) var(--s2g-space-2);
    color: var(--s2g-text-secondary);
    font-size: var(--s2g-font-size-sm);
    overflow-wrap: anywhere;
  }
  .treadle-count:empty { display: none; }
  .treadle-tree.s2g-context-menu { display: block; flex: 1; min-block-size: 0; }
  .treadle-tree > div:first-child {
    box-sizing: border-box;
    block-size: 100%;
    padding: 0 var(--s2g-space-1) var(--s2g-space-2);
    overflow: auto;
  }
  .treadle-tree > .s2g-action-menu {
    position: absolute;
    inset: var(--s2g-space-2) var(--s2g-space-1) auto auto;
  }
  .treadle-tree > .s2g-action-menu > .s2g-button:not([aria-expanded='true']) {
    border-color: transparent;
    background: none;
  }
  @media (pointer: fine) {
    .treadle-tree .s2g-tree-view { --s2g-control-height: 1.75rem; }
  }
  .treadle-tree .s2g-tree-row::after { display: none; }
  .treadle-tree :not([aria-expanded]) > .s2g-tree-row { padding-inline-start: 1.75rem; }

  .treadle-hits { padding: 0 var(--s2g-space-1) var(--s2g-space-3); overflow: auto; }
  .treadle-hits h4 {
    display: flex;
    justify-content: space-between;
    gap: var(--s2g-space-2);
    padding: var(--s2g-space-2) var(--s2g-space-3) var(--s2g-space-1);
    font-size: var(--s2g-font-size-sm);
    font-weight: var(--s2g-weight-semibold);
    overflow-wrap: anywhere;
  }
  .treadle-hits h4 > span { color: var(--s2g-text-muted); font-weight: var(--s2g-weight-normal); }
  .treadle-hits button {
    display: grid;
    grid-template-columns: 2.5ch minmax(0, 1fr);
    gap: var(--s2g-space-2);
    inline-size: 100%;
    min-block-size: 1.75rem;
    padding: var(--s2g-space-1) var(--s2g-space-3);
    border: 0;
    border-radius: var(--s2g-radius-sm);
    background: none;
    color: var(--s2g-text-secondary);
    font: var(--s2g-font-size-sm) / 1.5 var(--s2g-font-mono);
    text-align: start;
    white-space: nowrap;
    cursor: pointer;
  }
  .treadle-hits button > span:last-child { overflow: hidden; text-overflow: ellipsis; }
  .treadle-hits mark {
    border-radius: var(--s2g-radius-xs);
    background: color-mix(in srgb, var(--s2g-attention) 30%, transparent);
    color: var(--s2g-text);
  }
  .treadle-line { position: relative; color: var(--s2g-text-muted); text-align: end; }
  .treadle :is(.treadle-hits, .treadle-problems) button:hover { background: var(--s2g-surface-sunken); }
  .treadle :is(.treadle-hits, .treadle-problems) button:focus-visible {
    outline: var(--s2g-focus-width) solid var(--s2g-accent-text);
    outline-offset: calc(-1 * var(--s2g-focus-width));
  }

  .treadle-tabs {
    display: grid;
    grid-template: auto minmax(0, 1fr) / minmax(0, 1fr);
    block-size: 100%;
  }
  .treadle-tabs > .s2g-document-bar { background: var(--s2g-surface); }
  .treadle-tabs > .s2g-document-bar > .s2g-action-menu > .s2g-button:not([aria-expanded='true']) {
    border-color: transparent;
    background: none;
  }
  .treadle-tabs > [role='tabpanel'] { min-block-size: 0; margin: 0; }
  .treadle-tabs > [role='tabpanel']:focus-visible { outline-offset: calc(-1 * var(--s2g-focus-width)); }
  .treadle-empty { padding: var(--s2g-space-6); color: var(--s2g-text-secondary); }

  .treadle-problems {
    box-sizing: border-box;
    block-size: 100%;
    padding-block: var(--s2g-space-2);
    background: var(--s2g-surface);
    overflow: auto;
  }
  .treadle-problems > h3 { padding: 0 var(--s2g-space-4) var(--s2g-space-1); }
  .treadle-problems > h3 > span {
    margin-inline-start: var(--s2g-space-1);
    color: var(--s2g-text-muted);
    font-weight: var(--s2g-weight-normal);
  }
  .treadle-problems > .s2g-notice { margin: var(--s2g-space-2) var(--s2g-space-3); }
  .treadle-problems > ul { padding: 0 var(--s2g-space-1); list-style: none; }
  .treadle-problems button {
    display: grid;
    grid-template-columns: 1rem minmax(0, 1fr) auto;
    align-items: start;
    gap: var(--s2g-space-1) var(--s2g-space-2);
    inline-size: 100%;
    padding: var(--s2g-space-2) var(--s2g-space-3);
    border: 0;
    border-radius: var(--s2g-radius-sm);
    background: none;
    color: inherit;
    font: inherit;
    line-height: var(--s2g-line-height-tight);
    text-align: start;
    cursor: pointer;
  }
  .treadle-problems button > svg { block-size: 1lh; color: var(--s2g-danger); }
  .treadle-problems button[data-severity='warning'] > svg { color: var(--s2g-attention-text); }
  .treadle-problems button > span:last-child { color: var(--s2g-text-muted); }

  .treadle-result {
    display: grid;
    grid-template: auto minmax(0, 1fr) auto / minmax(0, 1fr);
    block-size: 100%;
  }
  .treadle-result > header {
    display: flex;
    align-items: center;
    gap: var(--s2g-space-1);
    padding-inline: var(--s2g-space-4) var(--s2g-space-1);
    min-block-size: var(--s2g-control-height);
    border-block-end: var(--s2g-border-width) solid var(--s2g-border);
    background: var(--s2g-surface);
  }
  .treadle-result > header > [role='status'] {
    flex: 1;
    min-inline-size: 0;
    padding-inline: var(--s2g-space-2);
    overflow: hidden;
    color: var(--s2g-text-muted);
    font-size: var(--s2g-font-size-sm);
    font-variant-numeric: tabular-nums;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .treadle-result > header > .s2g-icon-button[aria-pressed='true'] {
    background: var(--s2g-accent);
    color: var(--s2g-on-accent);
  }
  .treadle-result > header > .treadle-run {
    flex: none;
    min-inline-size: 5.5rem;
    border-color: transparent;
    background: none;
    white-space: nowrap;
  }
  .treadle-result > header > .s2g-button:hover:not([aria-pressed='true']) {
    background: var(--s2g-surface-sunken);
  }
  .treadle-picture { position: relative; }
  .treadle-picture > iframe {
    /* The page in the frame is transparent as long as both use the same scheme. */
    color-scheme: light;
    display: block;
    inline-size: 100%;
    block-size: 100%;
    border: 0;
  }
  .treadle-outdated {
    position: absolute;
    inset: auto var(--s2g-space-3) var(--s2g-space-3);
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--s2g-space-2) var(--s2g-space-4);
    padding: var(--s2g-space-2) var(--s2g-space-3);
    border: var(--s2g-border-width) solid var(--s2g-border-strong);
    border-radius: var(--s2g-radius-md);
    background: var(--s2g-surface-raised);
    line-height: var(--s2g-line-height-tight);
    overflow-wrap: anywhere;
  }
  .treadle-outdated > p { flex: 1 1 12rem; }
  .treadle-result > section {
    max-block-size: 9.5rem;
    padding: var(--s2g-space-2) var(--s2g-space-4);
    border-block-start: var(--s2g-border-width) solid var(--s2g-border);
    background: var(--s2g-surface);
    color: var(--s2g-text-secondary);
    font: var(--s2g-font-size-sm) / 1.6 var(--s2g-font-mono);
    font-variant-numeric: tabular-nums;
    overflow: auto;
    overflow-wrap: anywhere;
    white-space: pre-wrap;
  }
  .treadle-result > section:focus-visible {
    outline: var(--s2g-focus-width) solid var(--s2g-accent-text);
    outline-offset: calc(-1 * var(--s2g-focus-width));
  }
  .treadle-result > section > [data-kind='warn'] { color: var(--s2g-attention-text); }
  .treadle-result > section > [data-kind='error'] { color: var(--s2g-danger); }

  .treadle-window > .s2g-toast {
    position: absolute;
    z-index: 2;
    inset-block-end: calc(var(--s2g-control-height) + var(--s2g-space-4));
    inset-inline-start: var(--s2g-space-4);
    inline-size: max-content;
    max-inline-size: min(32rem, calc(100% - 2 * var(--s2g-space-4)));
  }
  .treadle-window > .s2g-toast > [role='status'] { flex-basis: auto; }
  .treadle-window > .s2g-status-bar { padding-inline: var(--s2g-space-4); }
  .treadle-window > .s2g-status-bar .s2g-button {
    min-block-size: 1.5rem;
    padding: 0 var(--s2g-space-1);
    border-color: transparent;
    background: none;
    font-size: inherit;
  }

  /* One area at a time. Hidden areas keep their size, so that scroll positions survive. */
  @container treadle (width < 52rem) {
    .treadle-window { grid-template-rows: auto auto minmax(0, 1fr) auto; }
    .treadle-header { padding-inline: var(--s2g-space-1); }
    .treadle-header > strong { display: none; }
    .treadle-areas {
      display: flex;
      flex-wrap: nowrap;
      margin: var(--s2g-space-2);
    }
    .treadle-window .treadle-areas > * {
      flex: 1 1 auto;
      padding-inline: var(--s2g-space-1);
      white-space: nowrap;
    }
    .treadle-header > .s2g-menu-bar { --s2g-menu-bar-padding-inline: var(--s2g-space-2); }
    .treadle-result > header > h3, .treadle-window > .s2g-status-bar .s2g-button { display: none; }
    .treadle-result > header > [role='status'] { padding: 0; }
    .treadle-panes [aria-valuenow] { display: none; }
    .treadle-panes > [role='group'], .treadle-panes .s2g-resizable-panels > [role='group'] {
      position: absolute;
      inset: 0;
      visibility: hidden;
    }
    .treadle-panes [role='group'][hidden] { display: block; }
    [data-area='files'] [role='group']:has(> .treadle-files),
    [data-area='code'] [role='group']:has(> .treadle-tabs),
    [data-area='problems'] [role='group']:has(> .treadle-problems),
    [data-area='result'] [role='group']:has(> .treadle-result) { visibility: visible; }
    .treadle-panes { border-block-start: var(--s2g-border-width) solid var(--s2g-border); }
    .treadle-files, .treadle-problems { background: var(--s2g-page); }
    .treadle-problems button { grid-template-columns: 1rem minmax(0, 1fr); }
    .treadle-problems button > span:last-child { grid-column: 2; }
    .treadle-hits button { min-block-size: 2.75rem; align-items: center; }
    .treadle-window > .s2g-status-bar { padding-inline: var(--s2g-space-3); }
  }
  @container treadle (width < 22rem) {
    .treadle-header > .s2g-menu-bar {
      --s2g-menu-bar-gap: 0;
      --s2g-menu-bar-padding-inline: 0.375rem;
    }
    .treadle-result > header > [role='status'] { white-space: normal; }
  }
`;
