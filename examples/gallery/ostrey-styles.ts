export const ostreyStyles = `
.ostrey {
  --ostrey-body: light-dark(#d8d0bf, #57534b);
  --ostrey-dark: light-dark(#b5aa94, #3b3833);
  --ostrey-light: light-dark(#f3eee1, #8a857a);
  --ostrey-line: light-dark(#352f2a, #e4dfd4);
  --ostrey-mend: light-dark(#cf3a1e, #ff6b47);

  container: ostrey / inline-size;
  box-sizing: border-box;
  max-inline-size: 72rem;
  margin-inline: auto;
  padding-inline: clamp(var(--s2g-space-2), 4%, var(--s2g-space-8));
  background: var(--s2g-page);
  color: var(--s2g-text);

  & :where(h1, h2, h3, h4) {
    margin: 0;
    font-weight: var(--s2g-weight-semibold);
    line-height: var(--s2g-line-height-tight);
    letter-spacing: -0.02em;
    text-wrap: balance;
  }
  & :where(p) { margin: 0; text-wrap: pretty; }
  & :where(ul, ol):where(:not(.s2g-prose *)) { margin: 0; padding: 0; list-style: none; }
  & [data-title] { font-size: clamp(1.875rem, 1.1rem + 3.4cqi, 3.25rem); line-height: 1.1; }
  & [data-title]:focus { outline: none; }
}
.ostrey-brand { display: inline-flex; align-items: center; gap: var(--s2g-space-2); }
.ostrey-art {
  display: block;
  flex: none;
  overflow: visible;
  fill: var(--ostrey-body);
  stroke: var(--ostrey-line);
  stroke-width: 1.4;
  stroke-linejoin: round;
  stroke-linecap: round;
}
.ostrey-b { fill: var(--ostrey-dark); }
.ostrey-c { fill: var(--ostrey-light); }
.ostrey-k { fill: var(--ostrey-line); stroke-width: 0.5; }
.ostrey-n { fill: none; stroke-width: 1; }
.ostrey-r { fill: var(--ostrey-mend); }
.ostrey-m { fill: none; stroke: var(--ostrey-mend); stroke-width: 2.6; }
.ostrey-s { fill: none; stroke: var(--ostrey-mend); stroke-width: 1.8; stroke-dasharray: 4 3.5; }
.ostrey-rod-edge { fill: none; stroke-width: 8.5; stroke-linecap: butt; }
.ostrey-rod { fill: none; stroke: var(--ostrey-dark); stroke-width: 5.7; stroke-linecap: butt; }

.ostrey-opening {
  display: grid;
  gap: var(--s2g-space-4);
  padding-block: clamp(var(--s2g-space-6), 5cqi, var(--s2g-space-12)) var(--s2g-space-6);

  & > p { max-inline-size: 56ch; font-size: var(--s2g-font-size-lg); color: var(--s2g-text-secondary); }
  & em { font-style: normal; font-weight: var(--s2g-weight-medium); color: var(--ostrey-mend); }
}
.ostrey-finder {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--s2g-space-3);
  padding-block-end: var(--s2g-space-4);

  & > .s2g-search-field { max-inline-size: 28rem; }
  & > .s2g-button { display: none; }
  @container ostrey (inline-size >= 44rem) {
    & .s2g-active-filters { display: none; }
  }
  @container ostrey (inline-size < 44rem) {
    grid-template-columns: minmax(0, 1fr) auto;

    & > .s2g-search-field { max-inline-size: none; }
    & > .s2g-button { display: inline-flex; }
    & > :not(.s2g-search-field, .s2g-button) { grid-column: 1 / -1; }
    &:not([data-open]) > .ostrey-facets, &[data-open] .s2g-active-filters { display: none; }
  }
}
.ostrey-facets {
  --s2g-facet-links-label-width: 9.5rem;
  display: grid;
  gap: var(--s2g-space-1);

  @container ostrey (inline-size < 44rem) {
    --s2g-facet-links-label-width: 100%;
    gap: var(--s2g-space-3);
  }
}
.ostrey-count {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--s2g-space-2) var(--s2g-space-4);
  color: var(--s2g-text-secondary);
}

.ostrey-way {
  display: grid;
  gap: var(--s2g-space-5) var(--s2g-space-8);
  padding-block: var(--s2g-space-6);

  & > div > :is(h2, h4) { font-size: 1.5rem; }
  & > div > p {
    margin-block-start: var(--s2g-space-2);
    max-inline-size: 44ch;
    color: var(--s2g-text-secondary);
  }
  @container ostrey (inline-size >= 60rem) {
    grid-template-columns: 13rem minmax(0, 1fr);
    padding-block: var(--s2g-space-8);
  }
}
.ostrey-shelf {
  display: flex;
  flex-wrap: wrap;
  row-gap: var(--s2g-space-8);

  & > li {
    flex: 1 1 max(9.5rem, var(--ostrey-share), var(--ostrey-width) + var(--s2g-space-4));
    min-inline-size: 0;

    @container ostrey (inline-size < 24rem) {
      flex-basis: max(8.25rem, var(--ostrey-width) + var(--s2g-space-2));
    }
  }
  & > li > a {
    display: grid;
    grid-template-rows: var(--ostrey-shelf) auto;
    align-items: end;
    color: inherit;
    text-decoration: none;

    & > svg { max-inline-size: calc(100% - var(--s2g-space-2)); }
    & > strong {
      padding-block-start: var(--s2g-space-3);
      padding-inline-end: var(--s2g-space-4);
      border-block-start: 3px solid var(--s2g-border-strong);
      font-weight: var(--s2g-weight-semibold);
      line-height: var(--s2g-line-height-tight);
    }
    & > strong > span {
      text-decoration: underline;
      text-decoration-color: var(--s2g-border-control);
      text-decoration-thickness: var(--s2g-border-width);
      text-underline-offset: 0.2em;
    }
    &:hover > strong > span {
      text-decoration-color: currentColor;
      text-decoration-thickness: var(--s2g-focus-width);
    }
    &:focus-visible {
      outline: var(--s2g-focus-width) solid var(--s2g-accent-text);
      outline-offset: var(--s2g-focus-offset);
    }
  }
  & > li > p {
    padding-inline-end: var(--s2g-space-4);
    margin-block-start: var(--s2g-space-1);
    color: var(--s2g-text-secondary);
  }
  & > li > .ostrey-found {
    margin-block-start: var(--s2g-space-2);
    color: var(--s2g-text);
    font-size: var(--s2g-font-size-sm);
  }
}

.ostrey-object {
  padding-block: var(--s2g-space-4) var(--s2g-space-6);

  & > [data-title] { margin-block-start: var(--s2g-space-5); }
}
.ostrey-line {
  margin-block-start: var(--s2g-space-2);
  font-size: var(--s2g-font-size-lg);
  color: var(--ostrey-mend);
}
.ostrey-columns {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--s2g-space-8) var(--s2g-space-12);
  padding-block: var(--s2g-space-6) var(--s2g-space-8);

  & .s2g-prose { margin-inline: 0; margin-block-start: var(--s2g-space-6); --s2g-prose-max-width: 38rem; }
  & .s2g-related-reading {
    --s2g-section-padding: var(--s2g-space-8) 0 0;
    --s2g-related-reading-image-width: 4.5rem;
    --s2g-related-reading-title-size: 1rem;
    --s2g-section-gap: var(--s2g-space-3);
  }
  & .s2g-related-reading svg { max-block-size: 5rem; }
  @container ostrey (inline-size >= 52rem) { grid-template-columns: minmax(0, 5fr) minmax(0, 3fr); }
}
.ostrey-plate {
  display: grid;
  place-items: center;
  padding: clamp(var(--s2g-space-5), 5%, var(--s2g-space-10));
  border-radius: var(--s2g-radius-md);
  background: var(--s2g-surface);

  & > svg { inline-size: 100%; block-size: clamp(14rem, 42cqi, 25rem); }
}
.ostrey-outside {
  padding-block: var(--s2g-space-4);
  border-block-start: var(--s2g-border-width) solid var(--s2g-border);
}

.ostrey-people, .ostrey-places { padding-block-end: var(--s2g-space-10); }
.ostrey-people {
  columns: 17rem 3;
  column-gap: var(--s2g-space-10);

  & h2, & h4 {
    padding-block: var(--s2g-space-2);
    border-block-end: 3px solid var(--s2g-border-strong);
    font-size: 1.5rem;
    break-after: avoid;
  }
  & section > ul > li { padding-block: var(--s2g-space-3) var(--s2g-space-4); break-inside: avoid; }
  & section > ul > li > p:first-child {
    font-size: var(--s2g-font-size-lg);
    line-height: var(--s2g-line-height-tight);
  }
  & section > ul > li > p + p { margin-block-start: var(--s2g-space-1); color: var(--s2g-text-secondary); }
  & div {
    display: grid;
    grid-template-columns: 4.5rem minmax(0, 1fr);
    align-items: baseline;
    margin-block-start: var(--s2g-space-2);
  }
  & div > span { color: var(--s2g-text-muted); }
}
.ostrey-people div a, .ostrey-places ul ul a { display: inline-block; padding-block: 0.1875rem; }
.ostrey-people [tabindex]:focus, .ostrey-places [tabindex]:focus {
  outline: var(--s2g-focus-width) solid var(--s2g-accent-text);
  outline-offset: var(--s2g-space-1);
  border-radius: var(--s2g-radius-xs);
}
.ostrey-places {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--s2g-space-8) var(--s2g-space-12);

  & > ul > li {
    padding-block: var(--s2g-space-4);
    border-block-start: var(--s2g-border-width) solid var(--s2g-border);
  }
  & h2, & h4 { font-size: 1.25rem; }
  & li > p { margin-block: var(--s2g-space-1) var(--s2g-space-2); color: var(--s2g-text-secondary); }
  & ul ul { display: flex; flex-wrap: wrap; column-gap: var(--s2g-space-4); }
  @container ostrey (inline-size >= 52rem) {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);

    & > svg { position: sticky; inset-block-start: var(--s2g-space-4); align-self: start; }
  }
}
.ostrey-map {
  display: block;
  inline-size: 100%;

  & .ostrey-land { fill: var(--ostrey-dark); fill-opacity: 0.45; stroke: var(--ostrey-line); }
  & .ostrey-sands { fill: none; stroke: var(--ostrey-line); stroke-width: 1.5; stroke-dasharray: 2 4; }
  & circle { fill: var(--ostrey-mend); stroke: var(--s2g-page); stroke-width: 1.5; }
  & text { fill: var(--s2g-text); font-size: 13px; font-weight: var(--s2g-weight-medium); }
  & a:hover text { text-decoration: underline; }
  & a:focus-visible { outline: var(--s2g-focus-width) solid var(--s2g-accent-text); outline-offset: 1px; }
}
.ostrey-years {
  padding-block-end: var(--s2g-space-10);

  & > li {
    display: grid;
    grid-template-columns: 3.5rem 4rem minmax(0, 1fr) auto;
    align-items: center;
    column-gap: var(--s2g-space-4);
    padding-block: var(--s2g-space-3);
    border-block-start: var(--s2g-border-width) solid var(--s2g-border);
  }
  & time { font-size: 1.25rem; font-weight: var(--s2g-weight-semibold); }
  & svg { inline-size: 4rem; block-size: 4rem; }
  & a { font-size: var(--s2g-font-size-lg); font-weight: var(--s2g-weight-semibold); }
  & p, & li > span { color: var(--s2g-text-secondary); }
  @container ostrey (inline-size < 34rem) {
    & > li { grid-template-columns: 2.75rem 3rem minmax(0, 1fr); column-gap: var(--s2g-space-3); }
    & svg { inline-size: 3rem; block-size: 3rem; }
    & time { font-size: var(--s2g-font-size-lg); }
    & > li > span:not(:empty) { grid-column: 3; }
  }
}
`;
