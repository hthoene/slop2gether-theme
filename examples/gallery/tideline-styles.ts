export const styles = `
.tideline {
  container: tideline / inline-size;
  display: grid;
  grid-template-rows: auto auto minmax(0, 1fr) auto;
  block-size: clamp(34rem, 100dvh - 6rem, 60rem);
  min-inline-size: 0;
  overflow: clip;
  border: var(--s2g-border-width) solid var(--s2g-border);
  border-radius: var(--s2g-radius-md);
  background: var(--s2g-page);
  --s2g-linked-images-height: 100%;

  &[data-dropping] { outline: var(--s2g-focus-width) solid var(--s2g-accent-text); }
  & > .s2g-notice { grid-row: 2; margin: var(--s2g-space-2); }
  & > .tideline-main { grid-row: 3; }
  & > .s2g-status-bar { grid-row: 4; }
  & > .s2g-status-bar .s2g-status-bar-view > div { gap: var(--s2g-space-4); }

  & button[aria-pressed='true'] {
    border-color: transparent;
    background: var(--s2g-accent);
    color: var(--s2g-on-accent);
  }
  & .s2g-button > span { text-box: trim-both cap alphabetic; }
}

.tideline-header {
  display: grid;
  background: var(--s2g-surface);
  border-block-end: var(--s2g-border-width) solid var(--s2g-border);

  & > div {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--s2g-space-2) var(--s2g-space-4);
    padding: var(--s2g-space-2) var(--s2g-space-3);
    min-inline-size: 0;
  }
  & > div + div { padding-block-start: 0; }
  & > div:first-child > span {
    display: flex;
    gap: var(--s2g-space-2);
    margin-inline-start: auto;
  }
  & .s2g-menu-bar {
    --s2g-menu-bar-background: transparent;
    min-inline-size: 0;
    border: 0;
  }
  & .s2g-icon-button { border-color: transparent; background: transparent; }
}

.tideline-filters, .tideline-modes {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--s2g-space-2) var(--s2g-space-4);
  margin-inline-start: auto;
}
.tideline-modes { gap: var(--s2g-space-2); }
.tideline-count {
  margin-inline-start: var(--s2g-space-1);
  opacity: 0.85;
}

.tideline .tideline-rating {
  --s2g-rating-size: var(--s2g-space-5);
  display: flex;
  align-items: center;
  gap: var(--s2g-space-2);
  font-size: var(--s2g-font-size-sm);

  & > legend { float: inline-start; margin: 0; }
  & .s2g-rating-stars { flex-wrap: nowrap; }
  & .s2g-rating-stars > label {
    flex: none;
    min-inline-size: 0;
    inline-size: var(--s2g-space-8);
  }
  & .s2g-button {
    border-color: transparent;
    background: transparent;
    padding-inline: var(--s2g-space-2);
    font-size: inherit;
  }
}

.tideline-main {
  display: grid;
  grid-template: minmax(0, 1fr) / minmax(0, 1fr);
  min-block-size: 0;
}
.tideline-main:has(> .tideline-panel) {
  grid-template-columns: minmax(0, 1fr) 20rem;
}
.tideline-stage {
  display: grid;
  grid-template: minmax(0, 1fr) auto / minmax(0, 1fr);
  min-block-size: 0;
  --s2g-thumbnail-size: var(--tideline-size);
}
.tideline-stage > .s2g-thumbnail-grid:not(.tideline-strip) { padding: var(--s2g-space-2); padding-block-start: 0; }
.tideline-strip {
  --s2g-thumbnail-size: 6.5rem;
  border-block-start: var(--s2g-border-width) solid var(--s2g-border);
  background: var(--s2g-surface);

  & .s2g-thumbnail-caption bdi { display: none; }
  & .s2g-thumbnail-caption { justify-content: center; min-block-size: 0.75rem; }
}
.tideline-empty {
  display: grid;
  align-content: center;
  justify-items: center;
}

.tideline-marks {
  display: inline-flex;
  align-items: center;
  gap: var(--s2g-space-1);

  & svg:not(.tideline-stars) { inline-size: 0.875rem; block-size: 0.875rem; }
}
.tideline-stars { display: block; block-size: 0.75rem; }

.tideline-cull {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--s2g-space-2) var(--s2g-space-4);
  padding: var(--s2g-space-2) var(--s2g-space-3);
  min-inline-size: 0;

  & > span { display: flex; gap: var(--s2g-space-2); }
  & > .tideline-advance {
    display: flex;
    align-items: center;
    gap: var(--s2g-space-2);
    font-size: var(--s2g-font-size-sm);
    cursor: pointer;
  }
  & > .s2g-slider {
    grid-template-columns: auto 8rem auto;
    margin-inline-start: auto;
    font-size: var(--s2g-font-size-sm);
    font-weight: var(--s2g-weight-normal);

    & > :is(input, [data-marks]) { grid-area: 1 / 2; }
    & > span:nth-child(2) { grid-area: 1 / 3; padding: 0; background: transparent; }
  }
}
.tideline-stage > .tideline-cull {
  border-block-start: var(--s2g-border-width) solid var(--s2g-border);
  background: var(--s2g-surface);
}

.tideline-facts {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0 var(--s2g-space-4);

  & > strong { color: var(--s2g-text); }
}
.tideline-compare .tideline-facts {
  column-gap: var(--s2g-space-2);

  & > .tideline-exposure { margin-inline-start: auto; }
  & > .s2g-button {
    min-block-size: var(--s2g-space-6);
    inline-size: var(--s2g-space-6);
    padding: 0;
    border-color: transparent;
    background: transparent;
  }
}

.tideline-panel {
  display: grid;
  align-content: start;
  gap: var(--s2g-space-5);
  overflow: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  min-block-size: 0;
  padding: var(--s2g-space-4);
  border-inline-start: var(--s2g-border-width) solid var(--s2g-border);
  background: var(--s2g-surface);
  --s2g-histogram-height: 6rem;

  & section > header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s2g-space-2);
    margin-block-end: var(--s2g-space-2);
  }
  & h3 { margin: 0; font-size: var(--s2g-font-size-body); font-weight: var(--s2g-weight-semibold); }
  & .s2g-edit-history ol { max-block-size: 12rem; overflow: auto; }
}

.tideline-sliders {
  display: grid;
  gap: var(--s2g-space-4);

  & > fieldset { margin: 0; padding: 0; border: 0; min-inline-size: 0; }
  & legend { padding: 0; font-weight: var(--s2g-weight-semibold); }
  & fieldset > div {
    display: grid;
    grid-template-columns: minmax(0, 1fr) var(--s2g-space-8);
    align-items: center;
  }
  & .s2g-slider {
    grid-template-columns: 4.5rem minmax(0, 1fr) 3.5rem;
    font-size: var(--s2g-font-size-sm);
    font-weight: var(--s2g-weight-normal);

    & > :is(input, [data-marks]) { grid-area: 1 / 2; }
    & > span:nth-child(2) {
      grid-area: 1 / 3;
      min-inline-size: 0;
      padding: 0;
      background: transparent;
      color: var(--s2g-text);
      text-align: end;
    }
  }
  & .s2g-button {
    min-block-size: var(--s2g-space-8);
    padding: 0;
    border-color: transparent;
    background: transparent;
    --s2g-icon-size: 0.875rem;
  }
}

.tideline-crop {
  min-block-size: 0;
  overflow: auto;

  & .s2g-photo-crop {
    display: grid;
    grid-template-rows: minmax(0, 1fr);
    block-size: 100%;
    --s2g-crop-height: auto;
  }
  & .s2g-crop-preview { min-block-size: 10rem; }
  & .s2g-crop-ranges {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
    gap: 0 var(--s2g-space-5);
  }
}
.tideline-split {
  container-type: size;
  display: grid;
  place-items: center;
  min-block-size: 0;
  background: var(--s2g-surface-sunken);

  & > .s2g-image-comparison {
    --_ratio: var(--s2g-image-comparison-ratio);
    inline-size: min(100cqi - 1rem, (100cqb - 5rem) * (var(--_ratio)));
  }
}
.tideline-unreadable {
  display: grid;
  place-content: center;
  block-size: 100%;
  padding: var(--s2g-space-2);
  text-align: center;
}

.tideline-apply {
  display: grid;
  gap: var(--s2g-space-5);

  & > fieldset { margin: 0; padding: 0; border: 0; min-inline-size: 0; }
  & legend { padding: 0; margin-block-end: var(--s2g-space-2); font-weight: var(--s2g-weight-semibold); }
  & label {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: var(--s2g-space-2);
    min-block-size: var(--s2g-control-height);
    cursor: pointer;
  }
  & fieldset > label > span:last-child { color: var(--s2g-text-secondary); text-align: end; }
  & .tideline-targets {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr));
    gap: var(--s2g-space-3);

    & canvas { grid-column: 1 / -1; inline-size: 100%; aspect-ratio: 3 / 2; object-fit: contain; }
  }
}
.tideline-export {
  display: grid;
  gap: var(--s2g-space-4);

  & table { max-block-size: 14rem; }
}
.tideline-outcome:empty { display: none; }

@container tideline (width < 64rem) {
  .tideline-cull > .s2g-slider { display: none; }
}

@media (width < 48rem) {
  .tideline { block-size: max(34rem, 100svh - 1rem); }
}

/* Give the photo the space. Tapping zooms, the menus keep every command within reach. */
@container tideline (width < 44rem) {
  .tideline-header > div {
    flex-wrap: nowrap;
    gap: var(--s2g-space-1);
    padding: var(--s2g-space-1) var(--s2g-space-2);
  }
  .tideline-header .s2g-menu-bar {
    flex: 1;
    overflow-x: auto;
    --s2g-menu-bar-padding-inline: var(--s2g-space-2);
  }
  .tideline-header > div:first-child > span { gap: 0; }
  .tideline-header .s2g-button[data-variant='primary'] {
    inline-size: var(--s2g-control-height);
    padding: 0;

    & > span { display: none; }
  }
  .tideline-header > div + div { flex-wrap: wrap; padding-block: 0 var(--s2g-space-1); }
  .tideline-header .s2g-segmented-control { flex: 1 1 100%; }
  .tideline-optional.tideline-optional, .tideline-steps.tideline-steps,
  .tideline-advance.tideline-advance, .tideline-description, .tideline-exposure { display: none; }

  .tideline-filters, .tideline-modes { flex: 1 1 100%; gap: var(--s2g-space-1); }
  .tideline-filters .s2g-segmented-control > label { padding-inline: var(--s2g-space-1); }
  .tideline-modes .s2g-button {
    flex: 1 1 auto;
    padding-inline: var(--s2g-space-1);
    font-size: var(--s2g-font-size-body);

    & > svg { display: none; }
  }
  [data-view='single'] .tideline-filters { display: none; }

  .tideline-stage { --s2g-thumbnail-size: 8.25rem; }
  .tideline-strip { --s2g-thumbnail-size: 4.75rem; }
  .tideline-strip .s2g-thumbnail-check { display: none; }
  .tideline-cull {
    flex-wrap: nowrap;
    gap: var(--s2g-space-2);
    padding: var(--s2g-space-1) var(--s2g-space-2);

    & .s2g-button[aria-label] { inline-size: var(--s2g-control-height); padding: 0; }
    & .s2g-button[aria-label] > span, & legend { display: none; }
    & .tideline-rating .s2g-rating-stars > label { inline-size: min(var(--s2g-space-8), 8.4cqi); }
  }
  .tideline-stage .s2g-linked-images-controls > .s2g-status-bar { display: none; }

  .tideline-facts { column-gap: var(--s2g-space-2); }
  .tideline-compare .tideline-facts {
    & > .tideline-marks { margin-inline-start: auto; }
    & > .tideline-marks > span { display: none; }
  }

  .tideline-main:has(> .tideline-panel) {
    grid-template: minmax(0, 9fr) minmax(0, 11fr) / minmax(0, 1fr);
  }
  .tideline-main > .tideline-stage:has(+ .tideline-panel) figcaption { display: none; }
  .tideline-panel {
    --s2g-histogram-height: 3rem;
    gap: var(--s2g-space-3);
    padding: var(--s2g-space-3);
    border-inline-start: 0;
    border-block-start: var(--s2g-border-width) solid var(--s2g-border);
  }
  .tideline-main:has(.tideline-crop) {
    grid-template: minmax(0, 1fr) / minmax(0, 1fr);

    & > .tideline-panel, & .tideline-strip { display: none; }
  }
}

@container tideline (width < 22rem) {
  .tideline-header .tideline-redo, .tideline-count { display: none; }
}
`;
