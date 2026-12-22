export const shopStyles = `
.marlpit {
  container: marlpit / inline-size;
  max-inline-size: 72rem;
  margin-inline: auto;
  padding-inline: clamp(var(--s2g-space-2), 4%, var(--s2g-space-8));
  background: var(--s2g-page);

  & :is(h1, h2, h3, h4):focus-visible { outline-offset: var(--s2g-focus-offset); }
  & p { margin: 0; max-inline-size: 65ch; text-wrap: pretty; }
  & img { display: block; inline-size: 100%; block-size: auto; border-radius: var(--s2g-radius-md); }
}
.marlpit-view {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--s2g-space-6);
  padding-block: var(--s2g-space-6) var(--s2g-space-12);
}
.marlpit-range {
  inline-size: 100%;
  border-spacing: 0;

  & :is(th, td) {
    padding: var(--s2g-space-4) var(--s2g-space-5) var(--s2g-space-4) 0;
    border-block-end: var(--s2g-border-width) solid var(--s2g-border);
    text-align: start;
    vertical-align: top;
  }
  & thead th {
    padding-block: var(--s2g-space-2);
    color: var(--s2g-text-secondary);
    font-weight: var(--s2g-weight-medium);
  }
  & tbody th { font-weight: inherit; }
  & tbody th a { font-size: var(--s2g-font-size-lg); font-weight: var(--s2g-weight-semibold); }
  & small { display: block; color: var(--s2g-text-secondary); font-size: var(--s2g-font-size-sm); }
  & td:first-child { inline-size: 26%; }
  & :is(th, td):last-child { padding-inline-end: 0; text-align: end; white-space: nowrap; }
}
.marlpit-label { display: none; }
.marlpit-pair {
  display: grid;
  gap: var(--s2g-space-6) var(--s2g-space-10);
  align-items: start;
}
.marlpit-heights {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--s2g-space-2);
  margin: 0;
  padding: var(--s2g-space-2) 0 0;
  list-style: none;
  text-align: center;

  & > li > span { display: block; color: var(--s2g-text-secondary); }
}
.marlpit-options {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 9rem), 1fr));
  gap: var(--s2g-space-2);
  margin: 0;
  padding: 0;
  border: 0;

  & > legend { padding: 0 0 var(--s2g-space-2); font-weight: var(--s2g-weight-semibold); }
  & > .s2g-choice-card + .s2g-choice-card { margin: 0; }
}
.marlpit-handles { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.marlpit-title { display: grid; gap: var(--s2g-space-2); justify-items: start; }
.marlpit-buy {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  gap: var(--s2g-space-3);

  & > .s2g-form-field { flex: 0 1 12.5rem; }
  & > .s2g-button { flex: 1 1 11rem; }
}
.marlpit-line {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s2g-space-2);

  & > .s2g-select { flex: 1 1 9.5rem; min-inline-size: 0; }
}
.marlpit-form {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--s2g-space-5);
  max-inline-size: 40rem;
}
.marlpit-place {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(8rem, 1fr);
  gap: var(--s2g-space-3);
}
@container marlpit (inline-size >= 52rem) {
  .marlpit-pair { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
}
@container marlpit (inline-size < 52rem) {
  .marlpit-range {
    &, & tbody { display: block; }
    & thead { position: absolute; clip-path: inset(50%); inline-size: 1px; overflow: hidden; }
    & tbody tr {
      display: grid;
      grid-template-columns: repeat(6, minmax(0, 1fr));
      grid-template-rows: auto 1fr;
      gap: var(--s2g-space-3);
      padding-block: var(--s2g-space-4);
      border-block-start: var(--s2g-border-width) solid var(--s2g-border);
    }
    & tbody :is(th, td), & tbody :is(th, td):last-child {
      padding: 0;
      border: 0;
      inline-size: auto;
      text-align: start;
      white-space: normal;
    }
    & tbody td { grid-column: span 2; }
    & tbody td:first-child { grid-column: 1 / 4; inline-size: auto; }
    & tbody th { grid-area: 1 / 4 / 3 / -1; }
    & tbody td:last-child { grid-area: 2 / 1 / auto / 4; }
  }
  .marlpit-label { display: block; color: var(--s2g-text-secondary); font-size: var(--s2g-font-size-sm); }
}
`;
