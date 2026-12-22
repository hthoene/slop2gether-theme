import { useState } from 'react';
import {
  addStrokes,
  DrawingSurface,
  DrawingTools,
  Stack,
  createDrawing,
  defaultDrawingTools,
  useDrawingHistory,
  type DrawingStroke,
} from '@slop2gether/react';
import type { Example } from './gallery';

const length = 390;
const halfWidth = (t: number) => 98 * Math.sin(Math.PI * t ** 0.82);

/** A point beside the midrib. `t` runs from stem to tip, `side` from edge to edge. */
function place(t: number, side: number) {
  const [x, y] = [t * length, side * halfWidth(t) - 26 * Math.sin(Math.PI * t)];
  return [140 + x * 0.86 + y * 0.51, 322 - x * 0.51 + y * 0.86];
}

/** A line across the leaf that starts and ends with little pressure. */
function trace(from: [t: number, side: number], to: [t: number, side: number], press = 0.5) {
  return Array.from({ length: 21 }, (_, i) => {
    const share = i / 20;
    const [t, side] = from.map((value, axis) => value + (to[axis] - value) * share);
    return [...place(t, side), 0.18 + press * Math.sin(Math.PI * share)];
  }).flat();
}

/** A beech leaf. Its lower edge and three veins are left for people to finish. */
function leafStudy() {
  const wash = { tool: 'wash', color: '#8a8a3c', size: 62, opacity: 0.3 } as const;
  const pencil = { tool: 'pencil', color: '#3f3c39', size: 3, opacity: 0.8 } as const;
  const ink = { tool: 'ink', color: '#1d1c1f', size: 5, opacity: 1 } as const;
  const veins = [0.12, 0.25, 0.38, 0.51, 0.64, 0.76];
  const strokes: DrawingStroke[] = [
    { ...wash, points: trace([0.12, -0.55], [0.88, -0.5]) },
    { ...wash, points: trace([0.1, 0.5], [0.8, 0.4]) },
    ...veins.map((t) => ({ ...pencil, points: trace([t, 0], [t + 0.15, -0.93]) })),
    ...veins.slice(0, 3).map((t) => ({ ...pencil, points: trace([t, 0], [t + 0.15, 0.93]) })),
    { ...ink, points: [96, 352, 0.7, 118, 336, 0.5, ...trace([0, 0], [1, 0], 0.25)] },
    { ...ink, points: trace([0, -1], [1, -1]) },
    { ...ink, points: trace([0, 1], [0.55, 1]) },
  ];
  return addStrokes(createDrawing({ width: 640, height: 420 }), strokes);
}

export function DrawingSurfaceDemo() {
  const { drawing, change, ...history } = useDrawingHistory(leafStudy);
  const [tools, setTools] = useState(defaultDrawingTools);
  return (
    <Stack>
      <div style={{ position: 'relative', aspectRatio: '640 / 420', background: '#fbfaf6' }}>
        <DrawingSurface
          label="Beech leaf with six pairs of veins"
          drawing={drawing}
          onChange={(next) => change(next)}
          tools={tools}
          onUndo={history.undo}
          onRedo={history.redo}
        />
      </div>
      <DrawingTools
        tools={tools}
        onToolsChange={setTools}
        onUndo={history.undo}
        onRedo={history.redo}
        canUndo={history.canUndo}
        canRedo={history.canRedo}
      />
    </Stack>
  );
}

export default {
  group: 'Media',
  render: DrawingSurfaceDemo,
  icon: 'M3 17c3-9 6-9 6-3s3 7 5 1 3-7 7-5',
} satisfies Example;
