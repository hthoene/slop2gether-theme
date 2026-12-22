export type ProjectFile = { id: string; path: string; text: string; saved: string };

const towel = `import yarns from './yarns.json';
import draft from './drafts/goose-eye.js';
import { drawCloth, drawDraft } from './drawing.js';
import { lay, weave } from './loom.js';
import { metresPerYarn } from './shopping.js';

// The picture shows 18 cm of the cloth, at 8 threads per centimetre.
const ends = 144;
const picks = 168;
const hem = 12;

// Stripes across the loom, from left to right, then the same again.
const warp = lay(
  [
    ['natural', 18],
    ['harbour', 6],
    ['natural', 4],
    ['harbour', 2],
    ['natural', 18],
    ['rust', 3],
  ],
  ends,
);

// What the shuttle carries, from top to bottom.
const weft = lay(
  [
    ['natural', 60],
    ['harbour', 8],
    ['natural', 4],
    ['rust', 4],
    ['natural', 4],
    ['harbour', 8],
  ],
  picks,
);

export default function draw(canvas) {
  const cloth = weave(draft, ends, picks);
  drawCloth(canvas, { cloth, warp, weft, yarns });
  drawDraft(canvas, { draft, ends, picks });

  console.log(\`\${draft.name}, enough yarn for 3 towels:\`);
  for (const [yarn, metres] of metresPerYarn(warp, weft)) {
    const balls = Math.ceil(metres / yarns[yarn].metres);
    console.log(\`\${yarn}: \${metres} m, \${balls} × 50 g\`);
  }
}
`;

const loom = `// A loom only knows three lists: which shaft holds each thread,
// which shafts a treadle lifts, and which treadle comes next.

/** For every crossing: does the warp thread lie on top? */
export function weave({ threading, tieUp, treadling }, ends, picks) {
  const cloth = [];
  for (let pick = 0; pick < picks; pick++) {
    const treadle = treadling[pick % treadling.length];
    const lifted = tieUp[treadle - 1];
    if (!lifted) {
      throw new Error(\`Treadle \${treadle} is not tied to any shaft.\`);
    }
    const row = [];
    for (let end = 0; end < ends; end++) {
      row.push(lifted.includes(threading[end % threading.length]));
    }
    cloth.push(row);
  }
  return cloth;
}

/** Turns [['natural', 18], ['rust', 3]] into one yarn per thread. */
export function lay(stripes, count) {
  const threads = stripes.flatMap(([yarn, width]) => Array(width).fill(yarn));
  return Array.from({ length: count }, (_, index) => threads[index % threads.length]);
}
`;

const drawing = `const thread = 8; // pixels
const margin = 6 * thread; // room for the draft

function shade(context, x, y, upright) {
  // Light falls on the middle of a thread, its edges stay dark.
  context.fillStyle = 'rgb(0 0 0 / 22%)';
  if (upright) context.fillRect(x + thread - 2, y, 2, thread);
  else context.fillRect(x, y + thread - 2, thread, 2);
  context.fillStyle = 'rgb(255 255 255 / 14%)';
  if (upright) context.fillRect(x + 2, y, 2, thread);
  else context.fillRect(x, y + 2, thread, 2);
}

export function drawCloth(canvas, { cloth, warp, weft, yarns }) {
  canvas.width = warp.length * thread + margin;
  canvas.height = weft.length * thread + margin;
  const context = canvas.getContext('2d');

  cloth.forEach((row, pick) => {
    row.forEach((warpOnTop, end) => {
      const x = end * thread;
      const y = pick * thread + margin;
      context.fillStyle = yarns[warpOnTop ? warp[end] : weft[pick]].colour;
      context.fillRect(x, y, thread, thread);
      shade(context, x, y, warpOnTop);
    });
  });
}

/** The threading above the cloth and the treadling beside it. */
export function drawDraft(canvas, { draft, ends, picks }) {
  const context = canvas.getContext('2d');
  context.fillStyle = '#8c8780';
  const mark = (x, y) => context.fillRect(x + 1, y + 1, thread - 2, thread - 2);

  for (let end = 0; end < ends; end++) {
    const shaft = draft.threading[end % draft.threading.length];
    mark(end * thread, (4 - shaft) * thread);
  }
  for (let pick = 0; pick < picks; pick++) {
    const treadle = draft.treadling[pick % draft.treadling.length];
    mark((ends + 1 + treadle) * thread, pick * thread + margin);
  }
}
`;

const shopping = `const towels = 3;
const towelLength = 0.9; // metres on the loom, before washing
const loomWaste = 0.7; // metres that never become cloth
const clothWidth = 0.5;
const threadsPerMetre = 800;

const count = (threads, yarn) => threads.filter((name) => name === yarn).length;

/** Share of each yarn in the stripes, times the length of all threads. */
export function metresPerYarn(warp, weft) {
  const warpMetres = clothWidth * threadsPerMetre * (towels * towelLength + loomWaste);
  const weftMetres = towels * towelLength * threadsPerMetre * clothWidth;

  return [...new Set([...warp, ...weft])].map((yarn) => {
    const inWarp = (count(warp, yarn) / warp.length) * warpMetres;
    const inWeft = (count(weft, yarn) / weft.length) * weftMetres;
    return [yarn, Math.ceil((inWarp + inWeft) / 10) * 10];
  });
}
`;

const yarns = `{
  "natural": { "colour": "#e9dfca", "metres": 340 },
  "harbour": { "colour": "#2f5a70", "metres": 340 },
  "rust": { "colour": "#b2502f", "metres": 340 },
  "ochre": { "colour": "#cf9a35", "metres": 310 },
  "ink": { "colour": "#2a2d35", "metres": 340 }
}
`;

const gooseEye = `/** Diamonds. Threading and treadling both run up and back down. */
const point = [1, 2, 3, 4, 1, 2, 3, 4, 3, 2, 1, 4, 3, 2];

export default {
  name: 'Goose eye',
  threading: point,
  tieUp: [[1, 2], [2, 3], [3, 4], [4, 1]],
  treadling: point,
};
`;

const herringbone = `/** Slanted lines that change direction every 16 threads. */
const up = [1, 2, 3, 4, 1, 2, 3, 4, 1, 2, 3, 4, 1, 2, 3, 4];

export default {
  name: 'Herringbone',
  threading: [...up, ...up.toReversed()],
  tieUp: [[1, 2], [2, 3], [3, 4], [4, 1]],
  treadling: [1, 2, 3, 4],
};
`;

const basket = `/** Two threads over, two under. Thick and quick to weave. */
export default {
  name: 'Basket weave',
  threading: [1, 1, 2, 2],
  tieUp: [[1], [2]],
  treadling: [1, 1, 2, 2],
};
`;

const readme = `# Harbour towels

Three tea towels on one warp for the kitchen at the boathouse.
Cotton 16/2, 8 threads per centimetre.

## Try another weave

1. Open \`towel.js\` and change \`goose-eye\` in the second line to
   \`herringbone\` or \`basket\`.
2. Swap a yarn in the stripes. All names are in \`yarns.json\`.
3. The amounts under the picture follow. Buy those.

*Weave the first 12 picks in plain natural.* They become the hem.
`;

const texts: Record<string, string> = {
  'towel.js': towel,
  'loom.js': loom,
  'drawing.js': drawing,
  'shopping.js': shopping,
  'yarns.json': yarns,
  'drafts/basket.js': basket,
  'drafts/goose-eye.js': gooseEye,
  'drafts/herringbone.js': herringbone,
  'README.md': readme,
};

export const entryId = 'towel.js';

export function originalFiles(): ProjectFile[] {
  return Object.entries(texts).map(([path, text]) => ({ id: path, path, text, saved: text }));
}
