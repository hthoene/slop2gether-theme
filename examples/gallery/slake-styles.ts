import { slakeArtStyles } from './slake-art-styles';

export const slakeStyles = `${slakeArtStyles}
.slake {
  container: slake / inline-size;
  box-sizing: border-box;
  max-inline-size: 78rem;
  margin-inline: auto;
  padding-inline: clamp(var(--s2g-space-2), 4%, var(--s2g-space-8));
  background: var(--s2g-page);
  color: var(--s2g-text);

  & :where(p, dl, dd, ul, ol, figure) { margin: 0; padding: 0; }
  & :where(ul, ol) { list-style: none; }
  & a.s2g-button { text-decoration: none; }
  & p { max-inline-size: 64ch; text-wrap: pretty; }
  & [data-title] {
    max-inline-size: 22ch;
    font-size: clamp(1.75rem, 1.1rem + 3cqi, 3rem);
    line-height: 1.1;
    letter-spacing: -0.02em;
    text-wrap: balance;

    &:focus { outline: none; }
  }
}
.slake-brand { display: inline-flex; align-items: center; gap: var(--s2g-space-2); }
.slake-page {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--s2g-space-8);
  padding-block: clamp(var(--s2g-space-6), 4cqi, var(--s2g-space-12)) var(--s2g-space-12);
}
.slake-stay {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--s2g-space-1) var(--s2g-space-5);
  padding-block: var(--s2g-space-3);
  border-block-end: var(--s2g-border-width) solid var(--s2g-border);
}
.slake-opening {
  display: grid;
  gap: var(--s2g-space-4);

  & > p { color: var(--s2g-text-secondary); font-size: var(--s2g-font-size-lg); }
}
.slake-welcome { max-inline-size: 36rem; position: relative; z-index: 1; }
.slake-note { color: var(--s2g-text-secondary); font-size: var(--s2g-font-size-sm); }

/* The list beside the drawing uses the same scale, so every label sits at its floor. */
.slake-stage {
  --slake-unit: 1px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 13rem;
  position: relative;
  margin-block-start: -11rem;

  & > svg { block-size: calc(640 * var(--slake-unit)); }
  & > ol {
    display: grid;
    grid-template-rows: repeat(4, calc(96 * var(--slake-unit)));
    align-content: start;
    padding-block-start: calc(89 * var(--slake-unit));
  }
  & li {
    display: grid;
    align-content: center;
    padding-inline-start: var(--s2g-space-4);
    border-block-end: var(--s2g-border-width) solid var(--s2g-border-strong);
    line-height: var(--s2g-line-height-tight);
  }
  & li > a { justify-self: start; font-size: var(--s2g-font-size-lg); font-weight: var(--s2g-weight-semibold); }
  & li > span { color: var(--s2g-text-secondary); }
  & li[data-floor='eel'] {
    position: absolute;
    inset-block-start: calc(238 * var(--slake-unit));
    inset-inline-end: calc(13rem + 640 * var(--slake-unit));
    padding: 0;
    border: 0;
  }
}
.slake-today {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s2g-space-2) var(--s2g-space-10);
  padding-block: var(--s2g-space-3);
  border-block: var(--s2g-border-width) solid var(--s2g-border);

  & > div { display: flex; flex-wrap: wrap; gap: 0 var(--s2g-space-3); }
  & dt { color: var(--s2g-text-secondary); }
  & dd { font-weight: var(--s2g-weight-semibold); }
}
.slake-pair {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
  gap: var(--s2g-space-8) var(--s2g-space-12);
  align-items: start;

  & > section { display: grid; justify-items: start; gap: var(--s2g-space-3); }
}
.slake-weekends {
  inline-size: 100%;

  & > li {
    display: grid;
    grid-template-columns: 11.5rem minmax(0, 1fr) auto;
    gap: 0 var(--s2g-space-4);
    align-items: baseline;
    padding-block: var(--s2g-space-3);
    border-block-end: var(--s2g-border-width) solid var(--s2g-border);
  }
  & span { color: var(--s2g-text-secondary); }
}

.slake-comparison {
  --slake-metre: 1.5rem;
  inline-size: 100%;
  border-spacing: 0;
  table-layout: fixed;

  & :is(th, td) {
    padding: var(--s2g-space-3) var(--s2g-space-4) var(--s2g-space-3) 0;
    border-block-end: var(--s2g-border-width) solid var(--s2g-border);
    text-align: start;
    vertical-align: top;
    font-weight: inherit;
  }
  & thead :is(th, td) { border-color: var(--s2g-border-strong); }
  & thead th { font-size: var(--s2g-font-size-lg); font-weight: var(--s2g-weight-semibold); }
  & :is(thead td, tbody th) { inline-size: 8.5rem; }
  & tbody th { color: var(--s2g-text-secondary); }
  & [data-plans] td { vertical-align: bottom; }
  & .slake-cell-name { display: none; }
}
.slake-offer {
  display: inline-grid;
  justify-items: start;
  gap: var(--s2g-space-1);

  & > strong { font-size: var(--s2g-font-size-lg); }
}
.slake-views {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
  gap: var(--s2g-space-8);
  align-items: end;

  & > figure { display: grid; gap: var(--s2g-space-2); }
  & figcaption { color: var(--s2g-text-secondary); font-size: var(--s2g-font-size-sm); }
  & .slake-plan { --slake-metre: 3.4rem; }
  & .slake-section { max-block-size: 26rem; border-radius: var(--s2g-radius-md); }
}

.slake-guests {
  display: flex;
  align-items: center;
  gap: var(--s2g-space-3);
  margin-block-end: calc(-1 * var(--s2g-space-3));

  & > .s2g-segmented-control { inline-size: 14rem; }
}
.slake-choice, .slake-request {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 24rem);
  gap: var(--s2g-space-6) var(--s2g-space-12);
  align-items: start;
}
.slake-choice > div { display: grid; justify-items: start; gap: var(--s2g-space-3); }
.slake-costs {
  display: grid;
  inline-size: 100%;

  & > div {
    display: flex;
    justify-content: space-between;
    gap: var(--s2g-space-4);
    padding-block: var(--s2g-space-2);
    border-block-end: var(--s2g-border-width) solid var(--s2g-border);
  }
  & > [data-total] {
    border: 0;
    font-size: var(--s2g-font-size-lg);
    font-weight: var(--s2g-weight-semibold);
  }
}
.slake-summary { display: grid; gap: var(--s2g-space-3); order: 1; }
.slake-form {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--s2g-space-5);
  max-inline-size: 36rem;
}
.slake-extras {
  display: grid;
  gap: var(--s2g-space-2);
  margin: 0;
  padding: 0;
  border: 0;

  & > legend { padding: 0 0 var(--s2g-space-2); font-weight: var(--s2g-weight-semibold); }
  & > .s2g-choice-card { margin: 0; }
}
.slake-message { white-space: pre-line; }

.slake-road-times {
  inline-size: 100%;
  border-spacing: 0;

  & caption { padding-block-end: var(--s2g-space-2); text-align: start; font-weight: var(--s2g-weight-semibold); }
  & :is(th, td) {
    padding: var(--s2g-space-2) var(--s2g-space-4) var(--s2g-space-2) 0;
    border-block-end: var(--s2g-border-width) solid var(--s2g-border);
    text-align: start;
    font-weight: inherit;
    white-space: nowrap;
  }
  & :is(th, td):nth-child(2) { inline-size: 55%; }
  & :is(th, td):last-child { padding-inline-end: 0; }
  & thead { color: var(--s2g-text-secondary); font-size: var(--s2g-font-size-sm); }
  & td > span:not(.slake-road-bar) { display: block; }
  & small { display: block; font-size: var(--s2g-font-size-sm); }
  & [data-own] { font-weight: var(--s2g-weight-semibold); }
}
.slake-hours { position: relative; display: block; block-size: 1lh; }
.slake-hours > span { position: absolute; transform: translateX(-50%); }
.slake-hours > span:first-child { transform: none; }
.slake-hours > span:last-child { transform: translateX(-100%); }
.slake-road-bar {
  position: relative;
  display: block;
  block-size: 1rem;
  border-block: var(--s2g-border-width) solid var(--slake-ink);

  & > i { position: absolute; inset-block: -1px; background: var(--slake-deep); }
}
.slake-ways {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
  gap: var(--s2g-space-6) var(--s2g-space-8);

  & > section { display: grid; align-content: start; gap: var(--s2g-space-2); }
}
.slake-rules > section {
  display: grid;
  grid-template-columns: 15rem minmax(0, 1fr);
  gap: var(--s2g-space-2) var(--s2g-space-8);
  padding-block: var(--s2g-space-5);
  border-block-start: var(--s2g-border-width) solid var(--s2g-border);

  & > div { display: grid; gap: var(--s2g-space-3); }
}
.slake-contact {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s2g-space-1) var(--s2g-space-5);
  font-style: normal;
}

@container slake (inline-size < 70rem) {
  .slake-stage > svg > g:first-child text { display: none; }
}
@container slake (inline-size < 64rem) {
  .slake-comparison {
    --slake-metre: 1.35rem;
    &, & tbody { display: block; }
    & thead { position: absolute; clip-path: inset(50%); inline-size: 1px; block-size: 1px; overflow: hidden; }
    & tbody tr {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      padding-block: var(--s2g-space-5);
      border-block-start: var(--s2g-border-width) solid var(--s2g-border-strong);
    }
    & tbody :is(th, td) { inline-size: auto; padding: var(--s2g-space-1) 0; border: 0; }
    & tbody th { color: var(--s2g-text); font-size: var(--s2g-font-size-lg); font-weight: var(--s2g-weight-semibold); }
    & tbody td { display: grid; grid-template-columns: 6.5rem minmax(0, 1fr); gap: var(--s2g-space-3); }
    & .slake-cell-name { display: inline; justify-self: start; }
    & [data-plans] { grid-template-columns: repeat(auto-fit, minmax(10.5rem, 1fr)); gap: var(--s2g-space-4); }
    & [data-plans] > th { grid-column: 1 / -1; }
    & [data-plans] > td { grid-template-columns: minmax(0, 1fr); align-content: end; gap: var(--s2g-space-1); }
  }
  .slake-offer { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 var(--s2g-space-3); }
  .slake-stage { --slake-unit: 0.85px; margin-block-start: -5rem; }
}
@container slake (inline-size < 56rem) {
  .slake-stage { margin-block-start: -2rem; }
  .slake-stage li[data-floor='eel'] { position: static; padding: var(--s2g-space-3) 0 0 var(--s2g-space-4); }
  .slake-pair, .slake-choice, .slake-request, .slake-views { grid-template-columns: minmax(0, 1fr); }
  .slake-summary { order: 0; }
}
@container slake (inline-size < 44rem) {
  .slake-stage {
    --slake-unit: 0.52px;
    grid-template-columns: minmax(0, 1fr) 8.5rem;
    margin-block-start: 0;

    & > svg text, & .slake-wide { display: none; }
    & > ol { display: contents; }
    & > ol > li { grid-column: 2; padding-inline-start: var(--s2g-space-2); font-size: var(--s2g-font-size-sm); }
    & li > a { font-size: var(--s2g-font-size-body); }
    & > svg { grid-area: 1 / 1 / 7 / 2; }
    grid-template-rows: calc(89 * var(--slake-unit)) repeat(4, calc(96 * var(--slake-unit))) auto auto;
    & li[data-floor='loft'] { grid-row: 2; }
    & li[data-floor='bins'] { grid-row: 3; }
    & li[data-floor='stone'] { grid-row: 4; }
    & li[data-floor='wheel'] { grid-row: 5; }
    & li[data-floor='eel'] { position: static; grid-area: 7 / 1 / 8 / 3; padding: var(--s2g-space-3) 0 0; }
  }
  .slake-weekends > li { grid-template-columns: minmax(0, 1fr) auto; }
  .slake-weekends > li > span { grid-row: 2; grid-column: 1 / -1; }
  .slake-rules > section { grid-template-columns: minmax(0, 1fr); }
  .slake-guests { justify-content: space-between; }
}
`;
