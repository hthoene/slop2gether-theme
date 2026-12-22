/** One set of tones for every drawing. Green means alive or new, orange marks a warning light. */
export const tallyArtStyles = `
.tally, .tally-art {
  --tally-sky: light-dark(#e9e6dd, #26292c);
  --tally-wall-a: light-dark(#d3cdc0, #37373a);
  --tally-wall-b: light-dark(#c0b8a9, #434347);
  --tally-wall-c: light-dark(#dcd8cd, #2d2e31);
  --tally-ink: light-dark(#38332f, #0c0c0d);
  --tally-glass: light-dark(#f4f1e8, #1a1b1d);
  --tally-road: light-dark(#a9a294, #29292b);
  --tally-pavement: light-dark(#cbc5b8, #3c3c3f);
  --tally-wood: light-dark(#4b3d33, #c9b8a6);
  --tally-leaf: light-dark(#5c8f4a, #7fb56a);
  --tally-leaf-dark: light-dark(#3d6b33, #4f8144);
  --tally-signal: light-dark(#e07b1a, #ff9d3d);
}
.tally-art {
  display: block;
  inline-size: 100%;
  block-size: auto;
  background: var(--tally-sky);

  & path, & circle { stroke-linecap: round; stroke-linejoin: round; }
  & .tally-sky { fill: var(--tally-sky); }
  & .tally-wall-a { fill: var(--tally-wall-a); }
  & .tally-wall-b { fill: var(--tally-wall-b); }
  & .tally-wall-c { fill: var(--tally-wall-c); }
  & .tally-dark { fill: var(--tally-ink); }
  & .tally-glass { fill: var(--tally-glass); }
  & .tally-paper { fill: light-dark(#faf7ee, #d9d5cb); }
  & .tally-thin { fill: none; stroke: light-dark(#8a8274, #6b6b70); stroke-width: 1.4; }
  & .tally-road { fill: var(--tally-road); }
  & .tally-pavement { fill: var(--tally-pavement); }
  & .tally-kerb { fill: light-dark(#e6e1d5, #58585c); }
  & .tally-ground { fill: light-dark(#6e6253, #1d1b19); }
  & .tally-stake { fill: none; stroke: light-dark(#8c7355, #a08a6c); stroke-width: 7; }
  & .tally-strap { fill: none; stroke: var(--tally-ink); stroke-width: 4; }
  & .tally-wood { fill: none; stroke: var(--tally-wood); }
  & .tally-wood-fill { fill: var(--tally-wood); }
  & .tally-leaf { fill: var(--tally-leaf); }
  & .tally-leaf-dark { fill: var(--tally-leaf-dark); }
  & .tally-hill { fill: light-dark(#c9cdb8, #26292a); }
  & .tally-field { fill: light-dark(#b8a88c, #2b2622); }
  & .tally-string { fill: none; stroke: light-dark(#8f7f63, #8d7f69); stroke-width: 1; }
  & .tally-vine { fill: none; stroke: var(--tally-leaf-dark); }
  & .tally-pole { fill: none; stroke: light-dark(#5a4632, #dcc7a8); stroke-width: 4; }
  & .tally-coat { fill: light-dark(#37536b, #7ba0bd); }
  & .tally-limb { fill: none; stroke: light-dark(#37536b, #7ba0bd); stroke-width: 10; }
  & .tally-limb-thin { fill: none; stroke: var(--tally-ink); stroke-width: 3; }
  & .tally-skin { fill: light-dark(#b98766, #c99a7a); }
  & .tally-body { fill: light-dark(#7d8a8c, #7d8a8c); }
  & .tally-body-dark { fill: light-dark(#5f6b6d, #5c686a); }
  & .tally-fins { fill: none; stroke: light-dark(#93a0a2, #96a3a5); stroke-width: 4; stroke-linecap: butt; }
  & .tally-girder { fill: light-dark(#a8402c, #b9503a); }
  & .tally-cab { fill: light-dark(#a8402c, #b9503a); }
  & .tally-beacon { fill: var(--tally-signal); }
  & .tally-vest { fill: var(--tally-signal); }
  & .tally-mark { fill: none; stroke: #2b2622; stroke-width: 3; }
  & .tally-hand { fill: none; stroke: #2b2622; stroke-width: 9; }
  & .tally-new { fill: var(--tally-leaf); }
}
.tally-plan {
  & text { fill: var(--s2g-text); font-size: 22px; font-weight: 500; }
  & .tally-road { fill: light-dark(#f4f1e8, #1b1c1d); }
  & .tally-wall-b { fill: light-dark(#d8d2c5, #3a3a3d); }
  & .tally-awning { fill: var(--tally-signal); }
  & .tally-then { fill: none; stroke: light-dark(#8a8274, #8b8b90); stroke-width: 2; stroke-dasharray: 7 7; }
  & .tally-then .tally-load { display: none; }
  & .tally-now { fill: light-dark(#a8402c, #b9503a); }
  & .tally-now .tally-load { fill: light-dark(#5f6b6d, #96a3a5); }
}
`;
