import { tallyArtStyles } from './tally-art-styles';
import { tallyPageStyles } from './tally-page-styles';

export const tallyStyles = `
.tally {
  container: tally / inline-size;
  box-sizing: border-box;
  max-inline-size: 78rem;
  margin-inline: auto;
  padding-inline: clamp(var(--s2g-space-3), 3%, var(--s2g-space-8));
  background: var(--s2g-page);
  color: var(--s2g-text);
  overflow-wrap: anywhere;

  & [data-title]:focus { outline: none; }
  & > .s2g-site-header { border-block-end-color: var(--s2g-text); }
  & > .s2g-site-header > a {
    font-size: clamp(1.375rem, 1.1rem + 1.6cqi, 2rem);
    font-weight: 750;
    letter-spacing: -0.045em;
  }
  & .s2g-site-footer { margin-block-start: var(--s2g-space-12); }
}
.tally-content { min-block-size: 60vh; }
.tally-date {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--s2g-space-1) var(--s2g-space-6);
  padding-block: var(--s2g-space-4) var(--s2g-space-6);

  & > :is(h1, h3) { margin: 0; font-size: 1rem; font-weight: var(--s2g-weight-semibold); }
  & > p { margin: 0; color: var(--s2g-text-secondary); }
}
.tally-briefs {
  display: grid;
  align-content: start;
  gap: var(--s2g-space-3);

  & > :is(h2, h4) {
    margin: 0;
    font-size: 1.1875rem;
    font-weight: var(--s2g-weight-semibold);
    line-height: 1.22;
    letter-spacing: -0.02em;

    @supports (text-box: trim-start cap alphabetic) { text-box: trim-start cap alphabetic; }
    @supports not (text-box: trim-start cap alphabetic) { margin-block-start: calc((0.73em - 1lh) / 2); }
  }
  & > article + article {
    padding-block-start: var(--s2g-space-3);
    border-block-start: var(--s2g-border-width) solid var(--s2g-border);
  }
}

.tally-long-read {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--s2g-space-4) var(--s2g-space-12);
  margin-block-start: var(--s2g-space-12);
  padding-block-start: var(--s2g-space-6);
  border-block-start: var(--s2g-border-width) solid var(--s2g-text);

  & > a > svg { display: block; inline-size: 100%; }
  & > :is(h2, h4) {
    margin: 0;
    font-size: clamp(1.75rem, 1rem + 3cqi, 2.75rem);
    font-weight: 400;
    line-height: 1.1;
    letter-spacing: -0.035em;
    text-wrap: balance;

    & > a { color: inherit; text-decoration: none; }
    & > a:hover {
      text-decoration: underline;
      text-decoration-thickness: 0.055em;
      text-underline-offset: 0.12em;
    }
    & > a:focus-visible {
      outline: var(--s2g-focus-width) solid var(--s2g-accent-text);
      outline-offset: var(--s2g-focus-offset);
    }
  }
  & > .s2g-prose { margin-inline: 0; }
  @container tally (inline-size >= 52rem) {
    grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);

    & > a { grid-column: 1 / -1; }
    & > .s2g-prose { margin-block-start: -0.15em; }
  }
}
.tally-voices {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--s2g-space-8) var(--s2g-space-12);
  margin-block-start: var(--s2g-space-12);
  padding-block-start: var(--s2g-space-6);
  border-block-start: var(--s2g-border-width) solid var(--s2g-text);

  & > section > :is(h2, h4) {
    margin: 0 0 var(--s2g-space-4);
    font-size: 1.375rem;
    font-weight: var(--s2g-weight-semibold);
    line-height: 1.2;
    letter-spacing: -0.025em;

    & > a {
      color: inherit;
      text-underline-offset: 0.14em;
      text-decoration-thickness: var(--s2g-border-width);
    }
  }
  & blockquote {
    margin: 0;

    & + blockquote { margin-block-start: var(--s2g-space-5); }
    & > p { margin: 0; max-inline-size: 58ch; font-size: 1.125rem; line-height: 1.5; text-wrap: pretty; }
    & > footer { margin-block-start: var(--s2g-space-1); }
  }
  @container tally (inline-size >= 56rem) { grid-template-columns: minmax(0, 1fr) 23rem; }
}
.tally-prices > p { margin: 0 0 var(--s2g-space-4); color: var(--s2g-text-secondary); text-wrap: pretty; }

${tallyPageStyles}
${tallyArtStyles}
`;
