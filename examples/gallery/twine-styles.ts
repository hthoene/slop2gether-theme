export const twineStyles = `
.twine-lesson {
  box-sizing: border-box;
  container-type: inline-size;
  max-inline-size: 82rem;
  margin-inline: auto;
  padding-inline: clamp(var(--s2g-space-3), 3%, var(--s2g-space-8));
  background: var(--s2g-page);
  color: var(--s2g-text);
}
.twine-opening {
  --s2g-article-header-max-width: 50rem;
  padding-block: var(--s2g-space-6) var(--s2g-space-5);
}
.twine-columns {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--s2g-space-8);
  align-items: start;
  margin-block-end: var(--s2g-space-12);
}
.twine-film {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--s2g-space-3);
  --s2g-transcript-height: 20rem;

  & > p {
    max-inline-size: 65ch;
    margin: 0;
    color: var(--s2g-text-secondary);
    text-wrap: pretty;
  }
  & .s2g-video-player { scroll-margin-block-start: var(--s2g-space-2); }
}
.twine-reading {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  justify-items: start;
  gap: var(--s2g-space-3);
  margin-block-start: var(--s2g-space-2);

  & > .s2g-transcript { inline-size: 100%; }
}
.twine-text {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--s2g-space-12);
  font-size: max(1rem, var(--s2g-font-size-body));

  & section > :is(h2, h4) {
    margin: 0 0 var(--s2g-space-3);
    font-size: 1.5rem;
    font-weight: var(--s2g-weight-semibold);
    line-height: var(--s2g-line-height-tight);
    letter-spacing: -0.025em;
  }
  & section > p {
    max-inline-size: 60ch;
    margin: 0 0 var(--s2g-space-5);
    text-wrap: pretty;
  }
  & .s2g-illustrated-steps {
    --s2g-illustrated-steps-gap: var(--s2g-space-10);
    padding-inline-start: 1.6em;
  }
}
.twine-picture {
  margin-block: var(--s2g-space-3);

  & img {
    display: block;
    inline-size: 100%;
    max-inline-size: 26rem;
    block-size: auto;
    border-radius: var(--s2g-radius-sm);
  }
}
.twine-pair {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--s2g-space-2);
}
.twine-text table {
  @container (inline-size < 32rem) {
    --s2g-table-inset: 0.375rem;
    --s2g-table-column-min: 4ch;
    font-size: var(--s2g-font-size-sm);
  }
}
.twine-trouble {
  max-inline-size: 60ch;

  & + & {
    margin-block-start: var(--s2g-space-5);
    padding-block-start: var(--s2g-space-5);
    border-block-start: var(--s2g-border-width) solid var(--s2g-border);
  }
  & > :is(h3, h5) {
    margin: 0;
    font-size: var(--s2g-font-size-lg);
    font-weight: var(--s2g-weight-semibold);
    line-height: var(--s2g-line-height-tight);
    letter-spacing: -0.02em;
  }
  & > p { margin: var(--s2g-space-2) 0 var(--s2g-space-3); text-wrap: pretty; }
}
@container (inline-size >= 58rem) {
  .twine-columns {
    grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
    gap: clamp(var(--s2g-space-8), 5cqi, 4.5rem);
  }
  /* Film and transcript stay in view beside the steps where the window is tall enough. */
  @media (height >= 47rem) {
    .twine-film {
      position: sticky;
      inset-block-start: var(--s2g-space-4);
      --s2g-transcript-height: clamp(11rem, 100dvh - 38.5rem, 26rem);
    }
  }
}
`;
