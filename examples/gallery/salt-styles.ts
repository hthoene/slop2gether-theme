const rule = 'var(--s2g-border-width) solid var(--s2g-border)';
const quiet = 'color: var(--s2g-text-secondary);';
const small = 'font-size: var(--s2g-font-size-sm);';

const frame = `
  .salt-stage { container: salt-stage / inline-size; }
  .salt-app {
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    block-size: clamp(34rem, 100dvh - 5rem, 58rem);
    border: ${rule};
    background: var(--s2g-page);
    overflow: hidden;
  }
  .salt-app :is(p, h3, h4, dl, dd) { margin: 0; }
  .salt-top {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    justify-content: space-between;
    gap: var(--s2g-space-2) var(--s2g-space-5);
    padding: var(--s2g-space-3) var(--s2g-space-4);
    border-block-end: ${rule};
  }
  .salt-top h3 {
    font-size: var(--s2g-font-size-lg);
    font-weight: var(--s2g-weight-semibold);
    line-height: var(--s2g-line-height-tight);
    letter-spacing: -0.02em;
  }
  .salt-top p { ${quiet} ${small} }
  .salt-note {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s2g-space-3);
    padding: 0 0 var(--s2g-space-2);
    ${quiet} ${small}
  }
  .salt-note > button { flex: none; }
  .salt-body { flex: 1; display: grid; grid-template-rows: minmax(0, 1fr); min-block-size: 0; }
  .salt-body > div { min-inline-size: 0; min-block-size: 0; }
  .salt-body > [hidden] { display: none; }
  .salt-pane { overflow: auto; }
  .salt-pane:focus-visible {
    outline: var(--s2g-focus-width) solid var(--s2g-accent-text);
    outline-offset: calc(-1 * var(--s2g-focus-width));
  }
  .salt-talk {
    display: flex;
    flex-direction: column;
    padding: 0 var(--s2g-space-4) var(--s2g-space-3);
  }
  .salt-talk > .s2g-message-history { flex: 1; }
  .salt-talk [role='log'] > ol { gap: var(--s2g-space-5); padding-block: var(--s2g-space-3); }
  .salt-turn { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--s2g-space-4); }
  .salt-write {
    display: grid;
    gap: var(--s2g-space-2);
    padding-block-start: var(--s2g-space-2);
    border-block-start: ${rule};
  }
  .salt-idle {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s2g-space-3);
  }
  .salt-idle > .s2g-button { flex: none; max-inline-size: 60%; }
  .salt-actions { display: flex; flex-wrap: wrap; gap: var(--s2g-space-2); }
  @container salt-stage (width >= 60rem) {
    .salt-body { grid-template-columns: minmax(0, 11fr) minmax(24rem, 9fr); }
    .salt-talk { border-inline-start: ${rule}; }
  }
  @container salt-stage (width < 30rem) {
    .salt-top { padding: var(--s2g-space-2) var(--s2g-space-3); }
    .salt-top > .s2g-segmented-control { inline-size: 100%; box-sizing: border-box; }
    .salt-top > .s2g-segmented-control > label { padding-inline: var(--s2g-space-2); }
    .salt-talk { padding-inline: var(--s2g-space-3); }
  }
`;

const list = `
  .salt-bar {
    position: sticky;
    inset-block-start: 0;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s2g-space-3);
    padding: var(--s2g-space-2) var(--s2g-space-4);
    border-block-end: ${rule};
    background: var(--s2g-page);
  }
  .salt-list { inline-size: 100%; border-collapse: collapse; }
  .salt-list caption {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  .salt-list :is(th, td) {
    padding: var(--s2g-space-2) var(--s2g-space-2);
    border-block-end: ${rule};
    font-weight: var(--s2g-weight-normal);
    text-align: start;
    vertical-align: baseline;
  }
  .salt-list :is(th, td):first-child { padding-inline-start: var(--s2g-space-4); }
  .salt-list tr > td:first-child { text-align: end; inline-size: 1.5rem; }
  .salt-list tr > td:last-child {
    inline-size: var(--s2g-control-height);
    padding-inline-end: var(--s2g-space-3);
    vertical-align: middle;
  }
  .salt-list thead :is(th, td) { ${quiet} ${small} padding-block: var(--s2g-space-1); }
  .salt-list th[scope='row'] { font-weight: var(--s2g-weight-semibold); }
  .salt-list th[scope='rowgroup'] {
    padding-block: var(--s2g-space-5) var(--s2g-space-1);
    border-block-end-color: var(--s2g-border-control);
    font-weight: var(--s2g-weight-semibold);
  }
  .salt-list small {
    display: block;
    font-size: var(--s2g-font-size-body);
    font-weight: var(--s2g-weight-normal);
    ${quiet}
  }
  .salt-list .s2g-icon-button:not(:hover, :active) { border-color: transparent; background: none; }
  .salt-trace { display: flex; flex-wrap: wrap; gap: 0 var(--s2g-space-3); }
  .salt-trace > button {
    padding: 0;
    min-block-size: 1.5rem;
    border: 0;
    background: none;
    font: inherit;
    ${small}
    font-weight: var(--s2g-weight-medium);
    text-align: start;
    cursor: pointer;
  }
  .salt-by-column { display: none; }
  .salt-added { margin: var(--s2g-space-3) var(--s2g-space-4); }
  @container salt-stage (width >= 60rem) {
    .salt-by-column { display: table-cell; }
    .salt-by { display: none; }
  }
  .salt-edit { display: grid; gap: var(--s2g-space-4); }
  .salt-edit h4 { margin: 0; font-size: var(--s2g-font-size-lg); }
  .salt-edit-pair { display: grid; grid-template-columns: 1fr 1fr; gap: var(--s2g-space-3); }
`;

const papers = `
  .salt-papers {
    display: grid;
    gap: var(--s2g-space-8);
    max-inline-size: 65ch;
    padding: var(--s2g-space-4) var(--s2g-space-4) var(--s2g-space-8);
  }
  .salt-papers h4 { font-size: var(--s2g-font-size-body); font-weight: var(--s2g-weight-semibold); }
  .salt-papers section > p { ${quiet} }
  .salt-papers dl { margin-block-start: var(--s2g-space-2); }
  .salt-papers dl > div {
    padding: var(--s2g-space-2);
    margin-inline: calc(-1 * var(--s2g-space-2));
    border-radius: var(--s2g-radius-sm);
  }
  .salt-papers dl > div[aria-current] { background: var(--s2g-accent-soft); }
  .salt-papers dl > div:focus-visible {
    outline: var(--s2g-focus-width) solid var(--s2g-accent-text);
  }
  .salt-papers dt { ${quiet} ${small} }
  .salt-sent { margin-block-start: var(--s2g-space-2); white-space: pre-line; }
  .salt-sent > p:first-child { ${quiet} ${small} }
`;

export const saltStyles = frame + list + papers;
