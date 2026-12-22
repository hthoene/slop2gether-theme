export const tallyPageStyles = `.tally-opening {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--s2g-space-4);
  max-inline-size: 44rem;
  padding-block: clamp(var(--s2g-space-6), 5cqi, var(--s2g-space-10)) var(--s2g-space-8);

  & > :is(h1, h3) {
    margin: 0;
    font-size: clamp(2rem, 1.3rem + 3cqi, 3rem);
    font-weight: var(--s2g-weight-semibold);
    line-height: 1.08;
    letter-spacing: -0.04em;
  }
  & > p {
    margin: 0;
    color: var(--s2g-text-secondary);
    font-size: var(--s2g-font-size-lg);
    text-wrap: pretty;
  }
  & > [role='status'] { font-size: var(--s2g-font-size-body); }
}

.tally-article {
  --tally-text: 40rem;
  padding-block-start: clamp(var(--s2g-space-6), 5cqi, var(--s2g-space-12));

  & > .s2g-article-header { --s2g-article-header-max-width: 50rem; margin-block-end: var(--s2g-space-6); }
  & > .s2g-correction-note {
    --s2g-correction-note-max-width: var(--tally-text);
    margin-block-end: var(--s2g-space-6);
  }
  & > .s2g-prose {
    --s2g-prose-max-width: 50rem;
    --s2g-prose-text-width: var(--tally-text);
    --s2g-prose-heading-gap: var(--s2g-space-10);
    --s2g-line-chart-height: 13rem;
    margin-inline: 0;

    & > .s2g-table-scroll { max-inline-size: var(--tally-text); }
    & > .s2g-quotation { margin-block: var(--s2g-space-8); }
    & > [tabindex]:focus { outline: none; }
    & > [tabindex] { scroll-margin-block-start: var(--s2g-space-4); }
  }
  & .s2g-related-reading { --s2g-section-max-width: 50rem; margin-inline: 0; }
  @container tally (inline-size >= 64rem) {
    & > :is(
      .s2g-article-header,
      .s2g-correction-note,
      .s2g-prose,
      .tally-live,
      .tally-end,
      .s2g-previous-next,
      .s2g-related-reading
    ) {
      margin-inline-start: 12rem;
    }
  }
}
.tally-article[data-short] > .s2g-article-header {
  --s2g-article-header-title-size: clamp(1.5rem, 1.1rem + 1.6cqi, 2rem);
  --s2g-article-header-max-width: var(--tally-text);
}
.tally-article[data-short] > .s2g-previous-next { max-inline-size: 50rem; }
.tally-live { max-inline-size: 50rem; & > .s2g-live-report { margin-block-start: var(--s2g-space-6); } }
.tally-end {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--s2g-space-3) var(--s2g-space-6);
  max-inline-size: var(--tally-text);
  margin-block: var(--s2g-space-8) var(--s2g-space-4);

  & > p { margin: 0; color: var(--s2g-text-secondary); }
}
.s2g-prose > .tally-letter {
  max-inline-size: var(--tally-text);
  scroll-margin-block-start: var(--s2g-space-4);

  &:focus { outline: none; }
  & + .tally-letter { margin-block-start: var(--s2g-space-8); }
  & > :is(h2, h4) {
    margin: 0;
    font-size: 1.25em;
    font-weight: var(--s2g-weight-semibold);
    line-height: 1.25;
    letter-spacing: -0.02em;
  }
  & > p { margin: var(--s2g-space-3) 0 0; }
  & > p:last-child { color: var(--s2g-text-secondary); font-size: var(--s2g-font-size-body); }
}
.tally-count {
  display: grid;
  margin: 0;
  padding: 0 !important;
  list-style: none;

  & > li {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: var(--s2g-space-1) var(--s2g-space-4);
    padding-block: var(--s2g-space-3);
    margin: 0;

    &:not(:last-child) { border-block-end: var(--s2g-border-width) solid var(--s2g-border); }
    & > :first-child { font-weight: var(--s2g-weight-semibold); }
    & > :last-child { grid-column: 1 / -1; display: flex; flex-wrap: wrap; gap: 2px; }
  }
  & svg { inline-size: 9px; fill: none; stroke: var(--s2g-text-secondary); stroke-width: 0.9; }
  & circle { display: none; }
  & [data-alive] { stroke: var(--tally-leaf-dark); & circle { display: block; fill: var(--tally-leaf); stroke: none; } }
  @container tally (inline-size >= 44rem) {
    & > li { grid-template-columns: 8.5rem minmax(0, 1fr) 6.5rem; align-items: center; }
    & > li > :nth-child(2) { order: 3; text-align: end; }
    & > li > :last-child { grid-column: auto; }
  }
}

.tally-writer {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--s2g-space-8) var(--s2g-space-12);
  padding-block-start: clamp(var(--s2g-space-6), 5cqi, var(--s2g-space-12));

  & > div > p { margin: var(--s2g-space-4) 0 0; text-wrap: pretty; }
  & .s2g-person-profile :is(h1, h3) {
    font-size: clamp(1.75rem, 1.3rem + 2cqi, 2.5rem);
    line-height: 1.1;
    letter-spacing: -0.035em;
  }
  & > section { display: grid; align-content: start; gap: var(--s2g-space-5); }
  & > section > :is(h2, h4) { margin: 0; font-size: 1.1875rem; font-weight: var(--s2g-weight-semibold); }
  & > section > article {
    padding-block-start: var(--s2g-space-5);
    border-block-start: var(--s2g-border-width) solid var(--s2g-border);
  }
  @container tally (inline-size >= 52rem) { grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); }
}
.tally-day {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--s2g-space-4) var(--s2g-space-8);
  padding-block: var(--s2g-space-6);
  border-block-start: var(--s2g-border-width) solid var(--s2g-text);

  & :is(h2, h4) {
    margin: 0 0 var(--s2g-space-1);
    font-size: 1.1875rem;
    font-weight: var(--s2g-weight-semibold);
    line-height: 1.3;
  }
  & ul { display: grid; gap: var(--s2g-space-4); margin: 0; padding: 0; list-style: none; }
  & li > a { font-size: 1.0625rem; font-weight: var(--s2g-weight-semibold); }
  & li > p {
    margin: var(--s2g-space-1) 0 0;
    max-inline-size: 65ch;
    color: var(--s2g-text-secondary);
    text-wrap: pretty;
  }
  & li > p > :last-child { color: var(--s2g-text-muted); white-space: nowrap; }
  @container tally (inline-size >= 48rem) { grid-template-columns: 14rem minmax(0, 1fr); }
}
.tally-earlier {
  margin-block-start: var(--s2g-space-10);
  padding-block-start: var(--s2g-space-5);
  border-block-start: var(--s2g-border-width) solid var(--s2g-text);

  & > :is(h2, h4) {
    margin: 0 0 var(--s2g-space-5);
    font-size: 1rem;
    font-weight: var(--s2g-weight-semibold);
  }
  & > div {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
    gap: var(--s2g-space-6) var(--s2g-space-8);
  }
}
.tally-corrections > .s2g-correction-note { max-inline-size: 44rem; }
@media print {
  @page tally { margin: 18mm 20mm; }
  body:has(> [data-s2g-print-root] > .tally-print), [data-s2g-print-root]:has(> .tally-print) {
    background: #fff;
  }
  .tally.tally-print {
    page: tally;
    max-inline-size: none;
    padding: 0;
    background: none;
    --s2g-page: #fff;
    --s2g-font-size-body: 9pt;
    --s2g-font-size-sm: 8pt;
    print-color-adjust: exact;

    & > p { margin: 0 0 6mm; font-size: 13pt; font-weight: 750; letter-spacing: -0.04em; }
    & .s2g-article-header {
      --s2g-article-header-title-size: 22pt;
      --s2g-article-header-max-width: none;
      margin-block-end: 5mm;
    }
    & .s2g-correction-note { margin-block-end: 5mm; }
    & .s2g-prose {
      --s2g-prose-font-size: 10.5pt;
      --s2g-prose-max-width: none;
      --s2g-prose-text-width: 145mm;
      --s2g-line-chart-height: 40mm;
      margin-inline: 0;
    }
    & .s2g-live-report { --s2g-live-report-max-width: 150mm; }
    & .s2g-live-report * { font-size: 10pt; }
    & .tally-count > li { padding-block: 1.2mm; }
    & .s2g-correction-note a { display: none; }
    & :is(figure, li, blockquote) { break-inside: avoid; }
    & figure:has(.tally-count) { break-inside: auto; }
    & :is(h1, h2, h3) { break-after: avoid; }
    & p { orphans: 3; widows: 3; }
  }
}
`;
