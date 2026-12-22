export const vaneStyles = `
  .vane { min-inline-size: 0; }
  .vane-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--s2g-space-2) var(--s2g-space-4);
    margin-block-end: var(--s2g-space-2);
  }
  .vane-bar > [role='status'] {
    flex: 1 1 8rem;
    text-align: end;
    color: var(--s2g-text-secondary);
    font-size: var(--s2g-font-size-sm);
  }
  .vane .s2g-dockable-panels { --s2g-dock-width: 17rem; --s2g-dock-inset: var(--s2g-space-3); }
  .vane-workspace {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: var(--s2g-space-3);
    align-items: start;
  }
  .vane-workspace > :not(.s2g-toolbar, .s2g-context-menu) { grid-column: 1 / -1; }
  .vane { --vane-height: clamp(22rem, 64svh, 44rem); }
  .vane-canvas { --s2g-zoomable-canvas-height: var(--vane-height); }
  .vane-workspace > .s2g-context-menu {
    position: relative;
    grid-template-columns: minmax(0, 1fr);
  }
  .vane-workspace > .s2g-context-menu > .s2g-action-menu {
    position: absolute;
    inset: var(--s2g-space-2) var(--s2g-space-2) auto auto;
  }
  @container (width >= 48rem) {
    /* Panels scroll on their own, so the drawing stays put when their content changes. */
    .vane .s2g-dock-layout > [role='tabpanel'] {
      block-size: calc(var(--vane-height) + 8rem);
      overflow: auto;
    }
  }
  .vane-canvas .s2g-status-bar-document > [role='status'] { display: none; }

  .vane-surface {
    --vane-edge: calc(-1 * var(--s2g-zoomable-canvas-overflow));
    position: absolute;
    inset: var(--s2g-zoomable-canvas-overflow);
    pointer-events: auto;
    touch-action: none;
    user-select: none;
    -webkit-user-select: none;
    outline: none;
  }
  .vane-surface[data-over] { cursor: move; }
  .vane-surface:not([data-tool='move']) { cursor: crosshair; }
  .vane-surface > span {
    position: absolute;
    outline: calc(1.5px / var(--s2g-zoomable-canvas-scale, 1)) solid var(--s2g-accent);
    background: color-mix(in srgb, var(--s2g-accent) 14%, transparent);
  }
  .vane-surface > [data-shape='ellipse'] { border-radius: 50%; }
  .vane-canvas:has(.vane-surface:focus-visible) .s2g-zoomable-canvas-viewport::after {
    content: '';
    position: absolute;
    inset: 0;
    border: var(--s2g-focus-width) solid var(--s2g-accent-text);
    pointer-events: none;
  }
  .s2g-zoomable-canvas-artwork > .vane-lines {
    position: absolute;
    inset: 0;
    overflow: visible;
    fill: none;
    stroke: #c2185b;
    stroke-width: calc(1px / var(--s2g-zoomable-canvas-scale, 1));
  }

  .vane-notes {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s2g-space-3);
    font-size: var(--s2g-font-size-sm);
    color: var(--s2g-text-secondary);
  }
  .vane-notes > p, .vane-hint { margin: 0; }
  .vane-notes > p { min-block-size: 2lh; align-content: center; }
  .vane-notes > label { flex: none; color: var(--s2g-text); }
  .vane-hint { color: var(--s2g-text-secondary); }

  .vane-wind {
    display: grid;
    grid-template-columns: auto minmax(5rem, 1fr) auto;
    align-items: center;
    gap: var(--s2g-space-1) var(--s2g-space-4);
    padding-block-start: var(--s2g-space-3);
    border-block-start: var(--s2g-border-width) solid var(--s2g-border);
    font-size: var(--s2g-font-size-sm);
    font-variant-numeric: tabular-nums;
  }
  .vane-balance {
    display: flex;
    block-size: var(--s2g-space-2);
    background: var(--s2g-accent);
    border-radius: var(--s2g-radius-xs);
    overflow: clip;
  }
  .vane-balance > span {
    background: var(--s2g-border-control);
    border-inline-end: 2px solid var(--s2g-page);
  }

  .vane-combine { display: grid; grid-template-columns: 1fr 1fr; gap: var(--s2g-space-2); }
  .vane-thumbnail { background: #eef0ea; }
  .vane-history ol { max-block-size: 24rem; overflow: auto; }
  .vane .s2g-layer-list { --s2g-layer-list-indent: var(--s2g-space-3); }
  .vane .s2g-fill-stroke-controls { --s2g-color-swatches-width: 22%; }

  @container (width < 48rem) {
    .vane-workspace { grid-template-columns: minmax(0, 1fr); }
    .vane-canvas { --s2g-zoomable-canvas-height: clamp(19rem, 88cqi, 30rem); }
    .vane-workspace > .s2g-toolbar {
      --s2g-toolbar-size: 2.5rem;
      --s2g-toolbar-gap: 0.125rem;
      --s2g-toolbar-group-gap: var(--s2g-space-2);
    }
    .vane-wind { grid-template-columns: minmax(0, 1fr); }
    .vane-shape {
      padding-block-start: var(--s2g-space-3);
      border-block-start: var(--s2g-border-width) solid var(--s2g-border);
    }
  }
`;
