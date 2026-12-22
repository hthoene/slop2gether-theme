export const mailStyles = `
  .hut-mail {
    container: hut / inline-size;
    outline: none;
  }
  .hut-window {
    display: grid;
    grid-template: auto minmax(0, 1fr) auto / minmax(0, 1fr);
    position: relative;
    block-size: clamp(34rem, 92svh, 60rem);
    box-sizing: border-box;
    border: var(--s2g-border-width) solid var(--s2g-border);
    border-radius: var(--s2g-radius-md);
    background: var(--s2g-page);
    overflow: clip;
  }
  .hut-mail :is(h3, h4, p, dl, dd, ul) { margin: 0; }
  .hut-window > .s2g-mobile-app-bar { display: none; }

  .hut-header {
    display: flex;
    align-items: start;
    gap: var(--s2g-space-3);
    padding: var(--s2g-space-2) var(--s2g-space-3);
    border-block-end: var(--s2g-border-width) solid var(--s2g-border);
    background: var(--s2g-surface);
  }
  .hut-header > strong {
    align-self: start;
    line-height: var(--s2g-control-height);
    padding-inline: var(--s2g-space-1) var(--s2g-space-3);
    font-weight: var(--s2g-weight-semibold);
  }
  .hut-search {
    display: flex;
    flex-wrap: wrap;
    flex: 1;
    align-items: center;
    gap: var(--s2g-space-2);
    max-inline-size: 46rem;
    margin-inline-end: auto;
  }
  .hut-search > .s2g-search-field { flex: 1 1 10rem; }
  .hut-search > .s2g-active-filters {
    --s2g-control-height: 1.75rem;
    flex-basis: 100%;
  }

  .hut-panes, .hut-panes .s2g-resizable-panels {
    --s2g-panels-height: 100%;
    --s2g-panel-divider-size: 1px;
    position: relative;
    min-block-size: 0;
  }
  .hut-panes [aria-valuenow]:not(:hover, :focus-visible, :active)::after { opacity: 0; }
  .hut-panes > [role='group'], .hut-panes .s2g-resizable-panels > [role='group'] {
    overflow: hidden;
  }

  .hut-folders {
    display: flex;
    flex-direction: column;
    gap: 1px;
    box-sizing: border-box;
    block-size: 100%;
    padding: var(--s2g-space-2);
    background: var(--s2g-surface);
    overflow: auto;
  }
  .hut-folders > strong {
    padding: var(--s2g-space-4) var(--s2g-space-3) var(--s2g-space-1);
    color: var(--s2g-text-muted);
    font-size: var(--s2g-font-size-sm);
    font-weight: var(--s2g-weight-medium);
  }
  .hut-folders > .s2g-sidebar-item { flex: none; }
  .hut-folders > [data-over] {
    outline: var(--s2g-focus-width) solid var(--s2g-accent-text);
    outline-offset: calc(-1 * var(--s2g-focus-width));
  }

  .hut-list.s2g-context-menu {
    display: block;
    position: relative;
    block-size: 100%;
  }
  .hut-list > div:first-child {
    display: flex;
    flex-direction: column;
    block-size: 100%;
  }
  .hut-list > .s2g-action-menu { position: absolute; inset-block-start: 0; inset-inline-end: 0; }
  .hut-list > .s2g-action-menu > .s2g-button,
  .hut-list-head .s2g-button:not([aria-expanded='true']) {
    border-color: transparent;
    background: transparent;
  }
  .hut-list > .s2g-action-menu > .s2g-button,
  .hut-list-head > .s2g-action-menu { margin-block: var(--s2g-space-1); }
  .hut-list > .s2g-action-menu > .s2g-button { inline-size: var(--s2g-control-height); padding: 0; }
  .hut-list-head {
    display: flex;
    align-items: center;
    gap: var(--s2g-space-2);
    flex: none;
    min-block-size: calc(var(--s2g-control-height) + var(--s2g-space-2));
    padding-inline: var(--s2g-space-4) calc(var(--s2g-control-height) + var(--s2g-space-1));
    border-block-end: var(--s2g-border-width) solid var(--s2g-border);
  }
  .hut-list-head > h3 { font-size: inherit; font-weight: var(--s2g-weight-semibold); }
  .hut-list-head > span {
    flex: 1;
    color: var(--s2g-text-muted);
    font-size: var(--s2g-font-size-sm);
    white-space: nowrap;
  }
  .hut-list .s2g-empty-state { padding: var(--s2g-space-5) var(--s2g-space-4); }

  .hut-rows {
    flex: 0 1 auto;
    min-block-size: 0;
    overflow: auto;
    overscroll-behavior: contain;
    outline: none;
  }
  .hut-period {
    padding: var(--s2g-space-3) var(--s2g-space-4) var(--s2g-space-1);
    color: var(--s2g-text-muted);
    font-size: var(--s2g-font-size-sm);
    font-weight: var(--s2g-weight-medium);
  }
  .hut-row {
    display: grid;
    grid-template-columns: 1rem minmax(0, 1fr);
    gap: var(--s2g-space-2);
    padding: var(--s2g-space-2) var(--s2g-space-4) var(--s2g-space-2) var(--s2g-space-3);
    border-block-end: var(--s2g-border-width) solid var(--s2g-border);
    line-height: 1.4;
    cursor: default;
    scroll-margin-block: var(--s2g-space-8) var(--s2g-space-2);
  }
  .hut-row:hover { background: var(--s2g-surface); }
  .hut-row[aria-selected='true'] { background: var(--s2g-accent-soft); }
  .hut-row:focus-visible {
    outline: var(--s2g-focus-width) solid var(--s2g-accent-text);
    outline-offset: calc(-1 * var(--s2g-focus-width));
  }
  .hut-check {
    position: relative;
    display: grid;
    place-items: center;
    align-self: start;
    inline-size: 1rem;
    block-size: 1rem;
    margin-block-start: 0.15rem;
    box-sizing: border-box;
    border: var(--s2g-border-width) solid var(--s2g-border-control);
    border-radius: var(--s2g-radius-xs);
    opacity: 0;
    cursor: pointer;
  }
  /* Extend the target to the edge of the row. */
  .hut-check::before { content: ''; position: absolute; inset: -0.75rem -0.5rem -2.75rem -0.9rem; }
  .hut-check > svg { inline-size: 0.75rem; visibility: hidden; }
  .hut-row:hover .hut-check, [data-picking] .hut-check { opacity: 1; }
  [data-picking] [aria-selected='true'] .hut-check {
    border-color: transparent;
    background: var(--s2g-accent);
    color: var(--s2g-on-accent);
  }
  [data-picking] [aria-selected='true'] .hut-check > svg { visibility: visible; }

  .hut-row-text { display: grid; min-inline-size: 0; }
  .hut-row-line { display: flex; align-items: center; gap: var(--s2g-space-2); min-inline-size: 0; }
  .hut-names, .hut-row-subject, .hut-row-file, .hut-preview > :last-child, .hut-kept > span + span,
  .hut-message-start {
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .hut-names, .hut-row-subject { flex: 0 1 auto; }
  .hut-row-line > :is(time, .hut-place) {
    flex: none;
    margin-inline-start: auto;
    color: var(--s2g-text-muted);
    font-size: var(--s2g-font-size-sm);
  }
  .hut-names { font-weight: var(--s2g-weight-medium); }
  .hut-row[data-unread] :is(.hut-names, .hut-row-subject) { font-weight: var(--s2g-weight-bold); }
  .hut-dot {
    flex: none;
    inline-size: 0.5rem;
    block-size: 0.5rem;
    border-radius: var(--s2g-radius-pill);
    background: var(--s2g-accent-text);
  }
  .hut-count { flex: none; color: var(--s2g-text-muted); font-size: var(--s2g-font-size-sm); }
  .hut-preview { color: var(--s2g-text-secondary); }
  .hut-draft-mark {
    flex: none;
    color: var(--s2g-attention-text);
    font-weight: var(--s2g-weight-medium);
  }
  .hut-row-files {
    gap: var(--s2g-space-1);
    color: var(--s2g-text-secondary);
    font-size: var(--s2g-font-size-sm);
  }
  .hut-row-files > svg { flex: none; inline-size: 0.875rem; block-size: 0.875rem; }

  .hut-reader { display: flex; flex-direction: column; block-size: 100%; }
  .hut-tools {
    display: flex;
    align-items: center;
    gap: var(--s2g-space-2);
    flex: none;
    min-block-size: calc(var(--s2g-control-height) + var(--s2g-space-2));
    padding-inline: var(--s2g-space-3);
    border-block-end: var(--s2g-border-width) solid var(--s2g-border);
  }
  .hut-tools > .s2g-toolbar {
    --s2g-toolbar-padding: 0px;
    --s2g-toolbar-group-gap: var(--s2g-space-4);
    border: 0;
    border-radius: 0;
    background: none;
  }
  .hut-tools > .s2g-toolbar button { flex-wrap: nowrap; }
  .hut-tools .hut-move > .s2g-button:not([aria-expanded='true']) {
    border-color: transparent;
    background: transparent;
    white-space: nowrap;
  }
  .hut-reader > .s2g-selection-actions {
    --s2g-selection-actions-inset: var(--s2g-space-1) var(--s2g-space-4);
    flex: none;
    border-width: 0 0 var(--s2g-border-width);
    border-radius: 0;
  }
  .hut-reader > .s2g-selection-actions > div > * { flex-grow: 0; }
  .hut-reader > .s2g-empty-state { margin-block: auto; }

  .hut-scroll {
    flex: 1;
    min-block-size: 0;
    overflow: auto;
    padding: var(--s2g-space-4) var(--s2g-space-6) var(--s2g-space-6);
  }
  .hut-subject {
    max-inline-size: 48rem;
    padding-block-end: var(--s2g-space-3);
    font-size: var(--s2g-font-size-lg);
    font-weight: var(--s2g-weight-semibold);
    line-height: var(--s2g-line-height-tight);
    letter-spacing: -0.01em;
    text-wrap: balance;
    outline: none;
  }
  .hut-subject small {
    margin-inline-start: var(--s2g-space-3);
    color: var(--s2g-text-muted);
    font-size: var(--s2g-font-size-sm);
    font-weight: var(--s2g-weight-normal);
    letter-spacing: 0;
  }
  .hut-message {
    max-inline-size: 48rem;
    border-block-start: var(--s2g-border-width) solid var(--s2g-border);
  }
  .hut-message-head {
    --s2g-avatar-size: 2rem;
    display: flex;
    align-items: center;
    gap: var(--s2g-space-3);
    box-sizing: border-box;
    inline-size: 100%;
    padding: var(--s2g-space-2) 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    line-height: 1.4;
    text-align: start;
  }
  button.hut-message-head { cursor: pointer; }
  button.hut-message-head:hover strong { text-decoration: underline; }
  button.hut-message-head:focus-visible {
    outline: var(--s2g-focus-width) solid var(--s2g-accent-text);
    border-radius: var(--s2g-radius-sm);
  }
  .hut-message-names { display: grid; flex: 1; min-inline-size: 0; }
  .hut-message-names > strong { font-weight: var(--s2g-weight-semibold); }
  .hut-message-names > span {
    color: var(--s2g-text-secondary);
    font-size: var(--s2g-font-size-sm);
  }
  .hut-message-head > time {
    flex: none;
    align-self: start;
    color: var(--s2g-text-muted);
    font-size: var(--s2g-font-size-sm);
    line-height: calc(1.4 * var(--s2g-font-size-body));
  }
  .hut-message-clip { display: grid; }
  .hut-message-clip > svg { inline-size: 1rem; block-size: 1rem; }
  .hut-message-content {
    padding: var(--s2g-space-1) 0 var(--s2g-space-5) calc(2rem + var(--s2g-space-3));
  }
  .hut-mail .s2g-prose {
    --s2g-prose-font-size: 0.9375rem;
    --s2g-prose-gap: var(--s2g-space-3);
    margin-inline: 0;
  }
  .hut-mail .s2g-prose blockquote {
    color: var(--s2g-text-secondary);
    font-size: inherit;
    font-weight: inherit;
    line-height: inherit;
    letter-spacing: 0;
  }
  .hut-files {
    display: flex;
    flex-wrap: wrap;
    gap: var(--s2g-space-2);
    margin-block-start: var(--s2g-space-4);
  }
  .hut-file {
    display: flex;
    align-items: center;
    gap: var(--s2g-space-2);
    max-inline-size: 100%;
    box-sizing: border-box;
    padding: var(--s2g-space-1);
    border: var(--s2g-border-width) solid var(--s2g-border);
    border-radius: var(--s2g-radius-sm);
  }
  .hut-file > .s2g-button { border-color: transparent; background: none; }
  .hut-mail .hut-sending {
    display: flex;
    align-items: center;
    gap: var(--s2g-space-3);
    margin-block-start: var(--s2g-space-4);
    color: var(--s2g-text-secondary);
  }

  .hut-kept {
    display: flex;
    align-items: center;
    gap: var(--s2g-space-2);
    max-inline-size: 48rem;
    padding-block: var(--s2g-space-2);
    border-block-start: var(--s2g-border-width) solid var(--s2g-border);
  }
  .hut-kept > span + span { flex: 1; color: var(--s2g-text-secondary); }

  .hut-composer { scroll-margin-block-end: var(--s2g-space-4); }
  .hut-composer {
    display: grid;
    gap: var(--s2g-space-2);
    max-inline-size: 48rem;
    padding-block-start: var(--s2g-space-2);
    border-block-start: var(--s2g-border-width) solid var(--s2g-border);
  }
  .hut-new > .hut-composer { border: 0; padding: 0; --s2g-rich-text-editor-min-height: 14rem; }
  .hut-composer[data-over] {
    outline: var(--s2g-focus-width) dashed var(--s2g-accent-text);
    outline-offset: var(--s2g-space-2);
  }
  .hut-composer {
    --s2g-rich-text-editor-min-height: 7rem;
    --s2g-rich-text-editor-padding: var(--s2g-space-3);
  }
  .hut-composer > header { display: flex; align-items: center; justify-content: space-between; }
  .hut-composer > header > h4 { font-size: inherit; font-weight: var(--s2g-weight-semibold); }
  .hut-composer > header > .s2g-button { border-color: transparent; background: none; }
  .hut-composer .s2g-rich-text-editor > label {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  .hut-field {
    display: grid;
    grid-template-columns: 3.75rem minmax(0, 1fr) auto;
    gap: var(--s2g-space-2);
    align-items: start;
  }
  .hut-field > label { line-height: var(--s2g-control-height); color: var(--s2g-text-secondary); }
  .hut-field .s2g-recipient-field { display: flex; flex-wrap: wrap; }
  .hut-field .s2g-recipient-field > .s2g-combobox { flex: 1 1 10rem; }
  .hut-field .s2g-recipient-field > [role='status'] { flex-basis: 100%; }
  .hut-field > :nth-child(2):last-child { grid-column: 2 / -1; }
  .hut-composer > footer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--s2g-space-2);
  }
  .hut-composer > footer > p { flex-basis: 100%; color: var(--s2g-attention-text); }
  .hut-composer > footer > p:empty { display: none; }
  .hut-composer .hut-discard { margin-inline-start: auto; }

  .hut-chosen { max-inline-size: 48rem; padding: 0; list-style: none; }
  .hut-chosen > li {
    display: grid;
    padding-block: var(--s2g-space-2);
    border-block-start: var(--s2g-border-width) solid var(--s2g-border);
  }
  .hut-chosen strong { font-weight: var(--s2g-weight-medium); }
  .hut-chosen span { color: var(--s2g-text-secondary); font-size: var(--s2g-font-size-sm); }

  /* Stay clear of the draft actions in the reading pane. */
  .hut-window > .s2g-toast {
    position: absolute;
    z-index: 2;
    inset-block-end: calc(var(--s2g-control-height) + var(--s2g-space-4));
    inset-inline-start: var(--s2g-space-4);
    inline-size: max-content;
    max-inline-size: min(32rem, calc(100% - 2 * var(--s2g-space-4)));
  }
  .hut-window > .s2g-toast > [role='status'] { flex-basis: auto; }
  .hut-window > .s2g-status-bar { padding-inline: var(--s2g-space-4); }
  .hut-window > .s2g-status-bar .s2g-button { min-block-size: 1.75rem; font-size: inherit; }

  .hut-shortcuts { --s2g-dialog-width: 44rem; }
  .hut-shortcut-groups {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
    gap: var(--s2g-space-5) var(--s2g-space-8);
  }
  .hut-shortcut-groups h4 { font-size: inherit; font-weight: var(--s2g-weight-semibold); }
  .hut-shortcut-groups dl > div {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s2g-space-3);
    padding-block: var(--s2g-space-1);
  }
  .hut-shortcut-groups dd { display: flex; gap: var(--s2g-space-1); }

  @media (pointer: coarse) {
    .hut-row .hut-check { opacity: 1; }
  }

  /* One pane at a time. Hidden panes keep their size, so that scroll positions survive. */
  @container hut (width < 52rem) {
    .hut-window { grid-template-rows: auto auto minmax(0, 1fr) auto; }
    .hut-window > .s2g-mobile-app-bar { display: flex; grid-row: 1; }
    .hut-header { grid-row: 2; }
    .hut-header > :not(.hut-search) { display: none; }
    [data-pane='folders'] .hut-header, [data-pane='reader'] .hut-header { display: none; }
    .hut-panes { grid-row: 3; }
    .hut-window > .s2g-status-bar { grid-row: 4; }
    [data-pane='reader'] .s2g-status-bar { display: none; }
    .hut-panes [aria-valuenow] { display: none; }
    .hut-panes > [role='group'], .hut-panes .s2g-resizable-panels > [role='group'] {
      position: absolute;
      inset: 0;
    }
    [data-pane='folders'] .hut-panes > [role='group']:last-child,
    [data-pane='list'] [role='group']:has(> .hut-folders),
    [data-pane='reader'] [role='group']:has(> .hut-folders),
    [data-pane='list'] [role='group']:has(> .hut-reader),
    [data-pane='reader'] [role='group']:has(> .hut-list) { visibility: hidden; }
    .hut-folders { background: none; }
    .hut-scroll { padding-inline: var(--s2g-space-4); }
    .hut-message-content { padding-inline-start: 0; }
    .hut-tools { padding-inline: var(--s2g-space-2); }
    .hut-tools > .s2g-toolbar { --s2g-toolbar-group-gap: var(--s2g-space-1); flex-wrap: nowrap; }
    .hut-tools > .s2g-toolbar button { gap: 0; font-size: 0; }
    .hut-tools .hut-move { margin-inline-start: auto; }
    .hut-tools > .s2g-toolbar > [role='group'] { flex-wrap: nowrap; }
    .hut-tools > .s2g-toolbar > [role='group']::before { display: none; }
    .hut-new > .hut-composer > header { display: none; }
    .hut-mail .s2g-prose { --s2g-prose-font-size: 1rem; }
  }
`;
