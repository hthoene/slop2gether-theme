/** Colors and lines of the section, the floor plans and the map. */
export const slakeArtStyles = `
.slake {
  --slake-ink: light-dark(#2c2a28, #e6e1d6);
  --slake-timber: light-dark(#8a5a33, #c08a57);
  --slake-sea: light-dark(#b9d0cf, #21403f);
  --slake-deep: light-dark(#3d7270, #7fb6b1);
  --slake-brick: light-dark(#d9c3b0, #4a3a31);
  --slake-air: light-dark(#fffdf7, #1d1c1a);
  --slake-cloth: light-dark(#b4472f, #d9694b);
}
.slake :where(.slake-section, .slake-plan, .slake-map) {
  display: block;
  stroke: var(--slake-ink);
  stroke-width: 1.5;
  stroke-linejoin: round;
  stroke-linecap: round;
  fill: none;

  & text {
    stroke: none;
    fill: var(--s2g-text-secondary);
    font-family: var(--s2g-font-sans);
    font-size: 13px;
  }
}
.slake-section {
  inline-size: 100%;

  &:not([data-view='mill']) text, &[data-view='eel'] .slake-sluice { display: none; }
  & .slake-sea { fill: var(--slake-sea); stroke: none; }
  & .slake-ripple { stroke: var(--slake-deep); }
  & .slake-tide { stroke: var(--slake-deep); stroke-dasharray: 6 6; }
  & .slake-earth { fill: var(--slake-brick); stroke: none; opacity: 0.55; }
  & .slake-stone { fill: var(--slake-brick); }
  & .slake-joints { stroke-width: 0.8; opacity: 0.45; }
  & .slake-room { fill: var(--slake-air); stroke-width: 1; }
  & :is(.slake-wall, .slake-roof) { fill: var(--slake-ink); stroke: none; }
  & .slake-floor { fill: var(--slake-timber); stroke: none; }
  & .slake-wood { stroke: var(--slake-timber); }
  & .slake-wood-fill { fill: var(--slake-timber); stroke-width: 1; }
  & .slake-linen { fill: light-dark(#fff, #d8d3c7); stroke-width: 1; }
  & .slake-cloth { fill: var(--slake-cloth); stroke-width: 1; }
  & .slake-person { fill: var(--slake-ink); stroke: none; }
  & .slake-stairs { stroke-width: 1.4; }
  & .slake-pane { fill: var(--slake-sea); stroke-width: 1.4; }
  & .slake-iron { fill: var(--slake-ink); }
  & .slake-glow { fill: #f0a03c; stroke: none; }
  & .slake-lamp { fill: #f0a03c; stroke-width: 1; }
  & .slake-bin { fill: var(--slake-timber); fill-opacity: 0.35; }
  & .slake-boards { stroke-width: 0.7; opacity: 0.6; }
  & .slake-chain { stroke-dasharray: 3 3; stroke-width: 1.8; }
  & .slake-millstone { fill: var(--slake-brick); }
  & .slake-gear { fill: var(--slake-brick); stroke-dasharray: 3.5 2.5; stroke-width: 3; }
  & .slake-wheel { stroke: var(--slake-timber); stroke-width: 3; }
}
.slake-plan {
  max-inline-size: 100%;
  stroke-width: 0.03;

  & .slake-plan-floor { fill: var(--slake-air); stroke: none; }
  & .slake-plan-wall { stroke-width: 0.16; stroke-linejoin: miter; }
  & .slake-plan-window { stroke: var(--slake-deep); stroke-width: 0.16; stroke-linecap: butt; }
  & .slake-plan-gap { stroke: var(--slake-air); stroke-width: 0.18; stroke-linecap: butt; }
  & .slake-linen { fill: light-dark(#fff, #38352f); }
  & .slake-tiles { fill: var(--slake-sea); stroke-width: 0.06; }
  & .slake-thing { fill: var(--slake-brick); }
  & .slake-headroom { fill: var(--slake-brick); fill-opacity: 0.45; stroke-dasharray: 0.12 0.1; }
  & text { font-size: 0.23px; text-anchor: middle; fill: var(--s2g-text); }
}
.slake-map {
  inline-size: 100%;
  border-radius: var(--s2g-radius-md);

  & .slake-sea { fill: var(--slake-sea); stroke: none; }
  & .slake-land { fill: light-dark(#e6dfc9, #35342c); }
  & .slake-mud { fill: var(--slake-brick); fill-opacity: 0.6; stroke: none; }
  & .slake-pond { fill: var(--slake-sea); }
  & .slake-rail { stroke-width: 5; stroke-dasharray: 2 7; stroke-linecap: butt; }
  & .slake-road { stroke-width: 5; }
  & .slake-ford { stroke-width: 5; stroke-dasharray: 12 7; stroke-linecap: butt; }
  & .slake-path { stroke: var(--slake-cloth); stroke-width: 3; }
  & .slake-place { fill: var(--slake-ink); }
  & text { font-size: 15px; font-weight: 500; fill: var(--s2g-text); }
  & .slake-water-name { fill: var(--slake-deep); }
}
@container slake (inline-size < 44rem) {
  .slake-map text { font-size: 19px; }
}
`;
