export const writingStyles = `
  .writing {
    container: writing / inline-size;
  }
  .writing-window {
    display: grid;
    grid-template: auto minmax(0, 1fr) auto / 19rem minmax(0, 1fr);
    position: relative;
    block-size: min(clamp(30rem, 92svh, 56rem), var(--writing-space, 100rem));
    box-sizing: border-box;
    border: var(--s2g-border-width) solid var(--s2g-border);
    border-radius: var(--s2g-radius-md);
    background: var(--s2g-page);
    overflow: clip;
  }
  .writing-header, .writing .s2g-status-bar { grid-column: 1 / -1; }
  .writing-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s2g-space-3);
    padding: var(--s2g-space-2) var(--s2g-space-2) var(--s2g-space-2) var(--s2g-space-4);
    border-block-end: var(--s2g-border-width) solid var(--s2g-border);
    background: var(--s2g-surface);
  }
  .writing-header strong { font-weight: var(--s2g-weight-semibold); }
  .writing .s2g-mobile-app-bar { display: none; }
  .writing .s2g-status-bar { padding-inline: var(--s2g-space-4); }

  .writing-outline {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: start;
    gap: var(--s2g-space-2);
    padding: var(--s2g-space-3) var(--s2g-space-2);
    border-inline-end: var(--s2g-border-width) solid var(--s2g-border);
    background: var(--s2g-surface);
    overflow: auto;
  }
  .writing-outline > .s2g-reorderable-list {
    --s2g-reorderable-list-gap: var(--s2g-border-width);
    inline-size: 100%;
  }
  .writing-outline > .s2g-button { margin-inline-start: 1.75rem; }
  .writing-columns {
    display: flex;
    justify-content: space-between;
    box-sizing: border-box;
    inline-size: 100%;
    /* Line up with the names and counts in the rows below. */
    padding-inline: 2.5rem calc(2 * var(--s2g-control-height) + var(--s2g-space-4));
    color: var(--s2g-text-muted);
    font-size: var(--s2g-font-size-sm);
  }
  .writing-row { display: flex; align-items: center; }
  .writing-row > .s2g-sidebar-item {
    flex: 1;
    padding-block: var(--s2g-space-2);
    font: inherit;
    line-height: var(--s2g-line-height-tight);
  }
  .writing-row > .s2g-action-menu > .s2g-button:not([aria-expanded='true']) {
    border-color: transparent;
    background: transparent;
  }
  .writing-row > .s2g-action-menu > .s2g-button:hover { background: var(--s2g-surface-sunken); }
  .writing-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }

  .writing-page {
    display: flex;
    flex-direction: column;
    min-inline-size: 0;
  }
  .writing-page > .s2g-find-replace {
    flex: none;
    border-block-end: var(--s2g-border-width) solid var(--s2g-border);
  }
  .writing-chapter {
    flex: 1;
    min-block-size: 0;
    overflow: auto;
    outline: none;
  }
  .writing-chapter[hidden] { display: none; }
  .writing .writing-title.s2g-textarea {
    padding: 0;
    margin-block-end: var(--s2g-space-5);
    border: 0;
    border-radius: 0;
    outline: none;
    background: transparent;
    font-size: var(--s2g-font-size-xl);
    font-weight: var(--s2g-weight-semibold);
    line-height: var(--s2g-line-height-tight);
    letter-spacing: -0.02em;
    --s2g-textarea-max-height: none;
  }

  .writing .s2g-toast {
    position: absolute;
    inset-block-end: calc(var(--s2g-control-height) + var(--s2g-space-4));
    inset-inline: 19rem 0;
    margin-inline: auto;
    inline-size: fit-content;
    max-inline-size: min(30rem, calc(100% - 19rem - 2 * var(--s2g-space-4)));
  }

  @container writing (width < 46rem) {
    .writing-window { grid-template: auto auto minmax(0, 1fr) / minmax(0, 1fr); }
    .writing-header { display: none; }
    .writing .s2g-mobile-app-bar { display: flex; grid-area: 1 / 1; }
    .writing .s2g-status-bar {
      grid-area: 2 / 1;
      min-block-size: 0;
      padding-block: var(--s2g-space-2);
      border-block: 0 var(--s2g-border-width) solid var(--s2g-border);
    }
    .writing-outline, .writing-page { grid-area: 3 / 1; }
    .writing-outline { border: 0; background: var(--s2g-page); }
    .writing[data-view='chapters'] .writing-page,
    .writing[data-view='text'] .writing-outline { display: none; }
    .writing[data-keyboard] .writing-page:has(> .s2g-find-replace:focus-within)
      .s2g-rich-text-toolbar { display: none; }
    .writing .s2g-toast {
      inset-inline: var(--s2g-space-2);
      max-inline-size: none;
      inline-size: auto;
    }
  }
`;
