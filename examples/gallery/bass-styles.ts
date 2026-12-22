const text = 'var(--s2g-text, #1c1c1c)';
const quiet = 'var(--s2g-text-secondary, #484443)';
const border = '1px solid var(--s2g-border, #cfcbc4)';

// The fallbacks keep the downloaded file readable without the theme.
export const recordStyles = `
  .bass-figure { position: relative; }
  .bass-figure > svg { display: block; inline-size: 100%; block-size: auto; }
  .bass-mark {
    display: inline-grid;
    place-items: center;
    flex: none;
    box-sizing: border-box;
    inline-size: 1.375rem;
    block-size: 1.375rem;
    border: 1px solid #1c1c1c;
    border-radius: 50%;
    background: #fff;
    color: #1c1c1c;
    font-size: .75rem;
    font-weight: 600;
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }
  .bass-figure > .bass-mark { position: absolute; translate: -50% -50%; }
  .bass-mark-new { background: #a51e2c; border-color: #fff; color: #fff; }
  .bass-legend { list-style: none; margin: 0; padding: 0; display: grid; gap: .5rem; }
  .bass-legend li { display: flex; gap: .625rem; }
  .bass-legend li > span:last-child { min-inline-size: 0; }
  .bass-record {
    color: ${text};
    line-height: 1.5;
    overflow-wrap: anywhere;
    container-type: inline-size;
  }
  :where(.bass-record) :is(h1, h2, h4, h5, p, dl, dd) { margin: 0; }
  .bass-record > header > :is(h1, h4) {
    font-size: 1.75rem;
    line-height: 1.2;
    font-weight: 600;
    text-wrap: balance;
  }
  .bass-record :is(h2, h5) { font-size: 1.125rem; line-height: 1.3; font-weight: 600; }
  .bass-record > header > p { margin-block-start: .5rem; color: ${quiet}; }
  .bass-record > section { margin-block-start: 2rem; }
  .bass-record > section > :is(h2, h5) { margin-block-end: .75rem; }
  .bass-found { padding-block: .75rem; border-block-start: ${border}; }
  .bass-found img {
    display: block;
    max-inline-size: 100%;
    inline-size: auto;
    block-size: auto;
    max-block-size: 20rem;
    margin-block-start: .5rem;
  }
  .bass-record dl > div { padding-block: .625rem; border-block-start: ${border}; }
  .bass-record dt { font-weight: 600; }
  .bass-record dd { color: ${quiet}; }
  .bass-record-marks > .bass-figure { max-inline-size: 26rem; margin-block-end: 1rem; }
  .bass-record-signed > div { display: grid; gap: 1.5rem; }
  .bass-record-signed > div > div { display: grid; align-content: end; }
  .bass-record-signed svg { justify-self: start; block-size: 5rem; max-inline-size: 100%; }
  .bass-record-signed > div > div > span {
    display: grid;
    align-content: end;
    min-block-size: 5rem;
    font-size: 1.5rem;
    font-weight: 600;
    line-height: 1.2;
  }
  .bass-record-signed > div p {
    margin-block-start: .5rem;
    padding-block-start: .5rem;
    border-block-start: ${border};
  }
  .bass-record-signed > p { margin-block-start: 1rem; color: ${quiet}; font-size: .8125rem; }
  @container (width >= 34rem) {
    .bass-record dl > div { display: grid; grid-template-columns: 11rem minmax(0, 1fr); gap: 1rem; }
    .bass-record-signed > div { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .bass-record-marks {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      column-gap: 1.5rem;
      align-items: start;
    }
    .bass-record-marks > :is(h2, h5) { grid-column: 1 / -1; }
  }
  .bass-file {
    margin: 0 auto;
    padding: 1.5rem 1rem;
    max-width: 44rem;
    background: #fff;
    font-family: system-ui, sans-serif;
  }
  @page bass-record { size: A4; margin: 15mm; }
  @media print {
    .bass-file { padding: 0; }
    .bass-record { page: bass-record; font-size: 10pt; print-color-adjust: exact; }
    .bass-record > section { margin-block-start: 1.5rem; }
    .bass-found, .bass-record dl > div, .bass-record-marks, .bass-record-signed { break-inside: avoid; }
    .bass-found img { max-block-size: 70mm; }
  }
`;

export const appStyles = `
  .bass-app {
    --s2g-mobile-navigation-height: clamp(28rem, 100dvh - 8rem, 46rem);
    container-type: inline-size;
    max-inline-size: 60rem;
    margin-inline: auto;
    border: var(--s2g-border-width) solid var(--s2g-border);
  }
  .bass-app .s2g-mobile-navigation-body { scroll-padding-block-end: 7rem; }
  .bass-screen {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    min-block-size: 100%;
    padding: var(--s2g-space-4) var(--s2g-space-4) 0;
  }
  :where(.bass-screen) :is(p, ul, h4) { margin: 0; }
  .bass-overview h4 { font-size: inherit; font-weight: var(--s2g-weight-semibold); }
  .bass-quiet, .bass-intro { color: var(--s2g-text-secondary); }
  .bass-intro strong { color: var(--s2g-text); font-weight: var(--s2g-weight-semibold); }
  .bass-overview, .bass-overview > div:last-child {
    display: grid;
    gap: var(--s2g-space-4);
    align-content: start;
  }
  .bass-overview > div:last-child > h4 { margin-block-end: calc(-1 * var(--s2g-space-2)); }
  .bass-footer {
    position: sticky;
    inset-block-end: 0;
    z-index: 6;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--s2g-space-2) var(--s2g-space-3);
    margin: auto calc(-1 * var(--s2g-space-4)) 0;
    padding: var(--s2g-space-3) var(--s2g-space-4);
    border-block-start: var(--s2g-border-width) solid var(--s2g-border);
    background: var(--s2g-page);
  }
  @media (height < 30rem) {
    .bass-footer { position: static; }
  }
  .bass-screen > :nth-last-child(2) { margin-block-end: var(--s2g-space-6); }
  .bass-footer > p { color: var(--s2g-text-secondary); }
  .bass-footer > p:empty { display: none; }
  .bass-footer[data-stale] > p { flex: 1 1 100%; color: var(--s2g-text); }
  .bass-footer[data-stale] > p > strong { color: var(--s2g-danger); }
  .bass-footer > div { display: flex; flex-wrap: wrap; gap: var(--s2g-space-2); margin-inline-start: auto; }
  .bass-footer > div:only-child { inline-size: 100%; justify-content: flex-end; }
  .bass-footer .s2g-button { min-block-size: 2.75rem; }
  .bass-points { list-style: none; padding: 0; margin-block-start: var(--s2g-space-3); }
  .bass-points > li {
    display: flex;
    flex-wrap: wrap;
    align-items: start;
    gap: var(--s2g-space-2) var(--s2g-space-3);
    padding-block: var(--s2g-space-3);
    border-block-start: var(--s2g-border-width) solid var(--s2g-border);
  }
  .bass-points label {
    display: flex;
    flex: 1 1 11rem;
    gap: var(--s2g-space-3);
    min-block-size: 2.75rem;
    cursor: pointer;
  }
  .bass-points label > span { display: grid; min-inline-size: 0; }
  .bass-points label > span > span { color: var(--s2g-text-secondary); }
  .bass-points label > input { flex: none; margin-block-start: .15em; }
  .bass-points > li > .s2g-button { min-block-size: 2.75rem; min-inline-size: 5.75rem; }
  @container (width < 22rem) {
    .bass-points label { flex-basis: 100%; }
    .bass-points > li > .s2g-button {
      margin-inline-start: calc(var(--s2g-icon-size) + var(--s2g-space-4));
    }
  }
  .bass-difference {
    flex: 1 0 100%;
    display: flex;
    align-items: start;
    gap: var(--s2g-space-3);
    padding-inline-start: calc(var(--s2g-icon-size) + var(--s2g-space-4));
    box-sizing: border-box;
  }
  .bass-difference > p { min-inline-size: 0; }
  .bass-difference > img { inline-size: 4rem; block-size: 4rem; object-fit: cover; flex: none; }
  .bass-missing { color: var(--s2g-danger); font-weight: var(--s2g-weight-medium); }
  .bass-form, .bass-form > div:first-child { display: grid; gap: var(--s2g-space-5); align-content: start; }
  .bass-form { margin-block-start: var(--s2g-space-4); }
  .bass-photo { display: grid; gap: var(--s2g-space-2); }
  .bass-photo > img { max-inline-size: 100%; inline-size: auto; block-size: auto; max-block-size: 16rem; }
  .bass-photo > div:not([hidden]) { display: flex; flex-wrap: wrap; gap: var(--s2g-space-2); }
  .bass-photo > small { color: var(--s2g-text-muted); font-size: var(--s2g-font-size-sm); }
  .bass-spot { display: grid; gap: var(--s2g-space-2); }
  .bass-spot [data-artwork] { flex: 1 1 16rem; max-inline-size: 20rem; }
  .bass-spot [data-panel] { flex: 1 1 12rem; }
  .bass-agreed { display: grid; gap: var(--s2g-space-2); }
  .bass-agreed ul { padding-inline-start: var(--s2g-space-5); }
  .bass-agreed li + li { margin-block-start: var(--s2g-space-1); }
  .bass-signatures { display: grid; gap: var(--s2g-space-6); margin-block-start: var(--s2g-space-5); }
  .bass-signatures > div { display: grid; gap: var(--s2g-space-2); justify-items: start; align-content: start; }
  .bass-signatures fieldset { inline-size: 100%; }
  @container (width >= 44rem) {
    .bass-overview, .bass-form {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      gap: var(--s2g-space-6);
    }
    .bass-signatures { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .bass-screen > .bass-record { inline-size: 100%; max-inline-size: 44rem; margin-inline: auto; }
  }
`;
