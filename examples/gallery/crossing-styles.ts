export const crossingStyles = `
.crossing-report {
  --crossing-barrier: light-dark(#b3261e, #ff8f80);

  box-sizing: border-box;
  max-inline-size: 70rem;
  margin-inline: auto;
  padding-inline: clamp(var(--s2g-space-3), 4%, var(--s2g-space-8));
  background: var(--s2g-page);
  color: var(--s2g-text);
}
.crossing-opening {
  --s2g-article-header-max-width: 46rem;
  padding-block-start: var(--s2g-space-8);
}
.crossing-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--s2g-space-3) var(--s2g-space-5);
  margin-block: var(--s2g-space-5) var(--s2g-space-8);
}
.crossing-report .s2g-table-of-contents > nav:not([data-compact]) {
  margin-inline-start: calc(-1 * var(--s2g-space-3));
}
.s2g-prose.crossing-text {
  --s2g-prose-max-width: 48rem;
  --s2g-prose-text-width: 38rem;
  --s2g-prose-heading-gap: var(--s2g-space-10);
  --s2g-histogram-height: 11rem;
  --s2g-line-chart-height: 12rem;
  --s2g-table-max-height: none;
  --s2g-figure-gap: var(--s2g-space-3);
  margin-inline: 0;

  & > :is(h2, h4) { font-size: clamp(1.25rem, 1.05rem + 1cqi, 1.625rem); }
  & .crossing-table {
    container-type: inline-size;

    @container (inline-size < 30rem) {
      & table {
        --s2g-table-inset: clamp(0.1875rem, 6cqi - 0.9rem, 0.375rem);
        --s2g-table-column-min: 5ch;
        font-size: var(--s2g-font-size-sm);
        overflow-wrap: break-word;
      }
    }
  }
  & .crossing-hours { --s2g-figure-max-width: 38rem; }
}
.crossing-report .s2g-footnotes {
  --s2g-footnotes-max-width: 38rem;
  margin-block-end: var(--s2g-space-10);
}
.crossing-scenes {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr));
  gap: var(--s2g-space-5) var(--s2g-space-6);

  & p { margin: 0 0 var(--s2g-space-2); text-wrap: balance; }
  & svg { display: block; inline-size: 100%; }
  & text { fill: var(--s2g-text); font-size: 12px; }
  & .crossing-road { fill: var(--s2g-border); }
  & .crossing-centre { stroke: var(--s2g-text-muted); stroke-dasharray: 6 6; }
  & .crossing-rail { stroke: var(--s2g-text-muted); stroke-width: 1.5; }
  & .crossing-stop { fill: var(--s2g-surface-raised); stroke: var(--s2g-border-control); }
  & .crossing-train { fill: var(--s2g-accent); }
  & .crossing-name { fill: var(--s2g-on-accent); font-weight: 600; text-anchor: middle; }
  & .crossing-barrier { stroke: var(--crossing-barrier); stroke-width: 4; }
  & .crossing-car { fill: var(--s2g-text-secondary); }
}
@media print {
  @page crossing { margin: 18mm 20mm; }
  .crossing-report.crossing-print {
    page: crossing;
    max-inline-size: none;
    padding: 0;
    background: none;
    --s2g-page: #fff;
    --s2g-font-size-body: 9.5pt;
    --s2g-font-size-sm: 8.5pt;
    font-size: 10.5pt;
    print-color-adjust: exact;

    & .crossing-opening { --s2g-article-header-title-size: 24pt; padding-block: 0 6mm; }
    & .s2g-prose {
      --s2g-prose-font-size: 10.5pt;
      --s2g-prose-max-width: none;
      --s2g-prose-text-width: 145mm;
      --s2g-histogram-height: 32mm;
      --s2g-line-chart-height: 36mm;
      --s2g-scatter-plot-height: 60mm;
    }
    & .s2g-heatmap :is(th, td) { padding-block: 0; }
    & figure > :not(.s2g-heatmap) :is(th, td) { padding-block: 0.8mm; }
    & .s2g-footnotes { --s2g-footnotes-max-width: none; }
    & :is(figure, tr, li, .s2g-table-scroll) { break-inside: avoid; }
    & :is(h1, h2, p:has(+ figure)) { break-after: avoid; }
    & > p { margin-block-start: 6mm; }
    & p { orphans: 3; widows: 3; }
  }
}
`;
