export const sashStyles = `
.sash-handbook {
  --sash-timber: light-dark(#e6d2ac, #5f4c33);
  --sash-stile: light-dark(#cfae78, #86693f);
  --sash-light: light-dark(#f4e8cf, #a58a5f);
  --sash-cavity: light-dark(#d9d5cc, #242424);
  --sash-glass: light-dark(#cfe0e2, #2f4549);
  --sash-metal: light-dark(#5d656b, #aab3b9);
  --sash-cord: light-dark(#a3401a, #f49a63);
  --sash-line: light-dark(#3b2d1c, #14100a);

  container: sash / inline-size;
  box-sizing: border-box;
  max-inline-size: 62rem;
  margin-inline: auto;
  padding-inline: clamp(var(--s2g-space-2), 4%, var(--s2g-space-8));
  background: var(--s2g-page);
  color: var(--s2g-text);

  & h1, & h2, & h3, & h4, & h5 {
    font-weight: var(--s2g-weight-semibold);
    line-height: var(--s2g-line-height-tight);
    letter-spacing: -0.02em;
    text-wrap: balance;
  }
  & [tabindex='-1']:focus { outline: none; }
}
.sash-title {
  margin: 0;
  max-inline-size: 22ch;
  font-size: clamp(1.75rem, 1.2rem + 2.6cqi, 2.75rem);
}
.sash-head {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: var(--s2g-space-4) var(--s2g-space-8);
  padding-block: var(--s2g-space-8);

  & p { margin: var(--s2g-space-2) 0 0; max-inline-size: 58ch; color: var(--s2g-text-secondary); }
  & > div { flex: 1 1 20rem; min-inline-size: 0; }
}
.s2g-prose.sash-text {
  --s2g-prose-max-width: 40rem;
  margin-inline: 0;

  & > .sash-section { font-size: 1.5rem; }
  & > :is(figure, .s2g-table-scroll) { margin-block: var(--s2g-space-6); }
  & > :is(figure, .s2g-table-scroll) + p { margin-block-start: 0; }
  & .s2g-data-table { font-size: var(--s2g-font-size-body); line-height: var(--s2g-line-height); }
  & td { white-space: nowrap; }
}
.sash-handbook .s2g-table-of-contents > nav:not([data-compact]) {
  margin-inline-start: calc(-1 * var(--s2g-space-3));
}
.sash-figure { --s2g-figure-max-width: 32rem; }
.sash-drawing {
  display: block;
  inline-size: 100%;
  font-size: 11.5px;

  & path, & rect, & circle { stroke: var(--sash-line); stroke-width: 1; }
  & text { fill: var(--s2g-text); stroke: none; }
  & .sash-wood { fill: var(--sash-timber); }
  & .sash-stile { fill: var(--sash-stile); }
  & .sash-light { fill: var(--sash-light); }
  & .sash-void { fill: var(--sash-cavity); }
  & .sash-glass { fill: var(--sash-glass); }
  & .sash-metal { fill: var(--sash-metal); }
  & .sash-cord { fill: none; stroke: var(--sash-cord); stroke-width: 2.5; }
  & .sash-cut { fill: none; stroke: var(--sash-cord); stroke-width: 3; }
  & .sash-leader, & .sash-gauge { fill: none; stroke: var(--s2g-text-secondary); }
  & .sash-mark circle { fill: var(--s2g-page); stroke: var(--s2g-text); }
  & .sash-mark text, & .sash-value { font-weight: 600; }
  & a:hover .sash-mark circle { fill: var(--s2g-accent); }
  & a:hover .sash-mark text { fill: var(--s2g-on-accent); }
}
.sash-start {
  display: grid;
  gap: var(--s2g-space-8) var(--s2g-space-10);
  padding-block-end: var(--s2g-space-10);

  & h2, & h4 { margin: 0 0 var(--s2g-space-3); font-size: var(--s2g-font-size-lg); }
  & ul, & ol { list-style: none; margin: 0; padding: 0; }
  @container sash (inline-size >= 46rem) {
    grid-template: 'faults parts' 'book parts' 1fr / minmax(0, 1fr) minmax(0, 24rem);

    & > .sash-faults { grid-area: faults; }
    & > .sash-window { grid-area: parts; }
    & > .sash-book { grid-area: book; }
  }
}
.sash-faults > li {
  display: grid;
  gap: var(--s2g-space-1) var(--s2g-space-4);
  padding-block: var(--s2g-space-3);
  border-block-start: var(--s2g-border-width) solid var(--s2g-border);
  font-size: var(--s2g-font-size-lg);
  line-height: var(--s2g-line-height-tight);

  @container sash (inline-size >= 34rem) {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    align-items: baseline;
  }
}
.sash-parts {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr));
  gap: 0 var(--s2g-space-4);
  margin-block-start: var(--s2g-space-3) !important;

  & > li { display: flex; align-items: center; gap: var(--s2g-space-2); min-block-size: 2.25rem; }
  & > li > span { inline-size: 1.25rem; font-weight: var(--s2g-weight-semibold); }
}
.sash-book {
  padding-block-start: var(--s2g-space-6);
  border-block-start: var(--s2g-border-width) solid var(--s2g-border);

  & h2, & h4 { margin: 0 0 var(--s2g-space-4); font-size: var(--s2g-font-size-lg); }
  & ol { list-style: none; margin: 0; padding: 0; }
  & > ol { display: grid; gap: var(--s2g-space-6) var(--s2g-space-8); }
  & > ol > li { display: grid; grid-template-columns: 1.5rem minmax(0, 1fr); }
  & strong { font-weight: var(--s2g-weight-semibold); }
  & p { margin: var(--s2g-space-1) 0 var(--s2g-space-2); color: var(--s2g-text-secondary); }
  & ol ol > li { padding-block: var(--s2g-space-1); }
  @container sash (inline-size >= 40rem) {
    & > ol { grid-template-columns: 1fr 1fr; }
  }
}
.sash-turn {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
  gap: var(--s2g-space-4);
  margin-block: var(--s2g-space-10) var(--s2g-space-8);
  padding-block-start: var(--s2g-space-4);
  border-block-start: var(--s2g-border-width) solid var(--s2g-border);

  & > div:last-child:not(:first-child) { text-align: end; }
  & span { display: block; color: var(--s2g-text-muted); }
  & a { font-size: var(--s2g-font-size-lg); }
}
@media print {
  @page sash { margin: 18mm 20mm; }
  .sash-handbook.sash-print {
    page: sash;
    max-inline-size: none;
    padding: 0;
    background: none;
    --s2g-page: #fff;
    --s2g-font-size-body: 9.5pt;
    --s2g-font-size-sm: 8.5pt;
    font-size: 10.5pt;
    print-color-adjust: exact;

    & .sash-head { padding-block: 0 6mm; }
    & .s2g-prose { --s2g-prose-font-size: 10.5pt; --s2g-prose-max-width: none; }
    & .sash-figure { --s2g-figure-max-width: 105mm; }
    & .s2g-footnotes { max-inline-size: none; }
    & :is(figure, tr, li, .s2g-table-scroll) { break-inside: avoid; }
    & :is(h1, h2, h3) { break-after: avoid; }
    & p { orphans: 3; widows: 3; }
  }
}
`;
