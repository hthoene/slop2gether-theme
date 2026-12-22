import { useState, type KeyboardEvent, type ReactNode } from 'react';
import {
  createsLoop,
  DescriptionList,
  EditHistory,
  FormField,
  NodeEditor,
  Select,
  Slider,
  type EditorNode,
  type NodeConnection,
  type NodeConnectionChange,
} from '@slop2gether/react';
import type { Example } from './gallery';
import {
  frameTitles,
  Photograph,
  Print,
  type DarkroomStep,
  type Frame,
  type Recipe,
} from './tarn-negatives';

type Settings = { format: string; warmth: number; grain: number };
type Darkroom = {
  positions: Record<string, { x: number; y: number }>;
  connections: readonly NodeConnection[];
  settings: Settings;
};
type HistoryStep = { id: string; label: string; key?: string; state: Darkroom };

const titles: Record<string, string> = {
  scan: 'Negative scan',
  develop: 'Develop',
  crop: 'Crop',
  tone: 'Tone',
  grain: 'Grain',
  small: 'Small print',
  large: 'Large print',
};
const formats: Record<string, number> = { '4 : 3': 4 / 3, Square: 1, Panorama: 2.4 };
const papers = {
  small: { width: 15, height: 10, label: '15 × 10 cm' },
  large: { width: 40, height: 30, label: '40 × 30 cm' },
};
type Paper = keyof typeof papers;

const wire = (from: string, to: string, port = 'picture'): NodeConnection => ({
  from: { node: from, port },
  to: { node: to, port: 'picture' },
});

const initial: Darkroom = {
  positions: {
    scan: { x: 24, y: 136 },
    develop: { x: 248, y: 24 },
    crop: { x: 456, y: 312 },
    tone: { x: 664, y: 312 },
    grain: { x: 872, y: 312 },
    small: { x: 1080, y: 24 },
    large: { x: 1080, y: 352 },
  },
  connections: [
    wire('scan', 'develop', '12'),
    wire('develop', 'small'),
    wire('develop', 'crop'),
    wire('crop', 'tone'),
    wire('tone', 'grain'),
    wire('grain', 'large'),
  ],
  settings: { format: '4 : 3', warmth: 60, grain: 35 },
};

function trace(id: string, { connections, settings }: Darkroom): Recipe | undefined {
  const source = connections.find(({ to }) => to.node === id)?.from;
  if (!source) return;
  if (source.node === 'scan') return { frame: source.port as Frame, steps: [] };
  const recipe = trace(source.node, { connections, settings } as Darkroom);
  const steps: Record<string, DarkroomStep> = {
    develop: { kind: 'develop' },
    crop: { kind: 'crop', ratio: formats[settings.format] },
    tone: { kind: 'tone', amount: settings.warmth },
    grain: { kind: 'grain', amount: settings.grain },
  };
  return recipe && { ...recipe, steps: [...recipe.steps, steps[source.node]] };
}

function describe(recipe: Recipe | undefined, { format, warmth, grain }: Settings) {
  if (!recipe) return 'No picture connected';
  const words = {
    develop: 'developed',
    crop: `cropped to ${format.toLowerCase()}`,
    tone: `warmth ${warmth}%`,
    grain: `grain ${grain}%`,
  };
  const negative = !recipe.steps.some(({ kind }) => kind === 'develop');
  return [
    `Frame ${recipe.frame}`,
    ...(negative ? ['still a negative'] : []),
    ...recipe.steps.map(({ kind }) => words[kind]),
  ].join(', ');
}

function useDarkroomHistory() {
  const [history, setHistory] = useState<{ steps: HistoryStep[]; index: number }>({
    steps: [{ id: '0', label: 'Original setup', state: initial }],
    index: 0,
  });
  const { steps, index } = history;
  const { state } = steps[index];

  function commit(label: string, change: Partial<Darkroom>, key?: string) {
    setHistory(({ steps, index }) => {
      const current = steps[index];
      // Keep one entry while the same slider or step keeps moving.
      const kept = steps.slice(0, key && current.key === key ? index : index + 1);
      const next = { id: String(kept.length), label, key, state: { ...current.state, ...change } };
      return { steps: [...kept, next], index: kept.length };
    });
  }

  function go(target: number) {
    if (steps[target]) setHistory({ steps, index: target });
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.defaultPrevented || event.altKey || !(event.ctrlKey || event.metaKey)) return;
    const key = event.key.toLowerCase();
    if (key !== 'z' && key !== 'y') return;
    event.preventDefault();
    go(index + (event.shiftKey || key === 'y' ? 1 : -1));
  }

  return { steps, index, state, commit, go, onKeyDown };
}

type History = ReturnType<typeof useDarkroomHistory>;

function PaperPrint({ paper, state }: { paper: Paper; state: Darkroom }) {
  const { width, height, label } = papers[paper];
  const recipe = trace(paper, state);
  return (
    <figure>
      <Print
        recipe={recipe}
        width={width}
        height={height}
        label={`${titles[paper]}. ${describe(recipe, state.settings)}`}
      />
      <figcaption>{recipe ? label : `${label}, no picture connected`}</figcaption>
    </figure>
  );
}

function stepContent({ state, commit }: History): Record<string, ReactNode> {
  const { settings } = state;
  function set(change: Partial<Settings>, label: string, key: string) {
    commit(label, { settings: { ...settings, ...change } }, key);
  }
  return {
    scan: (
      <div className="darkroom-film">
        {(['11', '12'] as const).map((frame) => (
          <figure key={frame}>
            <Photograph
              recipe={{ frame, steps: [] }}
              label={`Frame ${frame}, negative. ${frameTitles[frame]}`}
            />
            <figcaption>{frame}</figcaption>
          </figure>
        ))}
      </div>
    ),
    crop: (
      <FormField label="Format">
        <Select
          value={settings.format}
          onChange={(event) => {
            const format = event.currentTarget.value;
            set({ format }, `Crop to ${format.toLowerCase()}`, 'format');
          }}
        >
          {Object.keys(formats).map((format) => (
            <option key={format}>{format}</option>
          ))}
        </Select>
      </FormField>
    ),
    tone: (
      <Slider
        label="Warmth"
        value={settings.warmth}
        step={5}
        formatValue={(value) => `${value}%`}
        onChange={(event) => {
          const warmth = event.currentTarget.valueAsNumber;
          set({ warmth }, `Set warmth to ${warmth}%`, 'warmth');
        }}
      />
    ),
    grain: (
      <Slider
        label="Amount"
        value={settings.grain}
        step={5}
        formatValue={(value) => `${value}%`}
        onChange={(event) => {
          const grain = event.currentTarget.valueAsNumber;
          set({ grain }, `Set grain to ${grain}%`, 'grain');
        }}
      />
    ),
    small: <PaperPrint paper="small" state={state} />,
    large: <PaperPrint paper="large" state={state} />,
  };
}

function buildNodes(history: History): EditorNode[] {
  const content = stepContent(history);
  const picture = [{ id: 'picture', label: 'Picture' }];
  return Object.entries(titles).map(([id, title]) => ({
    id,
    title,
    ...history.state.positions[id],
    width: id === 'scan' ? 184 : id in papers ? 208 : 168,
    inputs: id === 'scan' ? undefined : picture,
    outputs:
      id === 'scan'
        ? [
            { id: '11', label: 'Frame 11' },
            { id: '12', label: 'Frame 12' },
          ]
        : id in papers
          ? undefined
          : [{ id: 'picture', label: id === 'develop' ? 'Positive' : 'Result' }],
    content: content[id],
  }));
}

function changeLabel({ added, removed }: NodeConnectionChange) {
  const { from, to } = added ?? removed[0];
  const source = from.node === 'scan' ? `frame ${from.port}` : titles[from.node];
  return added
    ? `Connect ${source} to ${titles[to.node]}`
    : `Disconnect ${titles[to.node]} from ${source}`;
}

const styles = `
.darkroom {
  container: darkroom / inline-size;
  --s2g-zoomable-canvas-height: clamp(24rem, 52vw, 38rem);

  & figure { margin: 0; }
  & svg[role='img'] {
    display: block;
    inline-size: 100%;
    outline: var(--s2g-border-width) solid var(--s2g-border);
  }
  & figcaption {
    margin-block-start: var(--s2g-space-2);
    color: var(--s2g-text-secondary);
  }
}

.darkroom .darkroom-film {
  display: grid;
  gap: var(--s2g-space-2);
  padding: var(--s2g-space-2) var(--s2g-space-5);
  background: #131313;
  border-inline: var(--s2g-space-2) dotted #d8d4ca;

  & svg[role='img'] { outline: none; }
  & figcaption { margin: 0; color: #d8d4ca; font-size: var(--s2g-font-size-sm); }
}

.darkroom-prints {
  display: none;
  position: sticky;
  inset-block-start: 0;
  z-index: 2;
  grid-template-columns: 1fr 1fr;
  align-items: end;
  gap: var(--s2g-space-3);
  padding-block: var(--s2g-space-3);
  background: var(--s2g-surface);

  & svg { max-block-size: 8rem; }
  & figcaption { font-size: var(--s2g-font-size-sm); }
}

.darkroom-record {
  display: grid;
  grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
  gap: var(--s2g-space-4) var(--s2g-space-8);
  margin-block-start: var(--s2g-space-5);

  & .s2g-edit-history ol { max-block-size: 11rem; overflow-y: auto; }
}

@container darkroom (width < 44rem) {
  .darkroom-prints { display: grid; }
  .darkroom-record { grid-template-columns: minmax(0, 1fr); }
  .darkroom .darkroom-film { max-inline-size: 10rem; }
  .darkroom .s2g-node-editor figure:not(.darkroom-film *) > svg { max-inline-size: 16rem; }
}
`;

function NodeEditorDemo() {
  const history = useDarkroomHistory();
  const { state, steps, index, commit, go } = history;
  return (
    <div className="darkroom" onKeyDown={history.onKeyDown}>
      <style>{styles}</style>
      <div className="darkroom-prints">
        <PaperPrint paper="small" state={state} />
        <PaperPrint paper="large" state={state} />
      </div>
      <NodeEditor
        label="Print development"
        width={1312}
        height={696}
        nodes={buildNodes(history)}
        connections={state.connections}
        connectionError={(connection, others) =>
          createsLoop(connection, others) ? 'This would create a loop.' : undefined
        }
        onConnectionsChange={(connections, change) => commit(changeLabel(change), { connections })}
        onNodeMove={(id, position) =>
          commit(
            `Move ${titles[id]}`,
            { positions: { ...state.positions, [id]: position } },
            `move ${id}`,
          )
        }
      />
      <div className="darkroom-record">
        <DescriptionList
          items={(['small', 'large'] as const).map((paper) => ({
            id: paper,
            label: `${titles[paper]}, ${papers[paper].label}`,
            value: describe(trace(paper, state), state.settings),
          }))}
        />
        <EditHistory
          aria-label="Darkroom history"
          steps={steps}
          currentId={String(index)}
          onChange={(id) => go(Number(id))}
        />
      </div>
    </div>
  );
}

export default {
  group: 'Layout',
  fullWidth: true,
  render: NodeEditorDemo,
  icon: 'M3 4h7v6H3z M14 14h7v6h-7z M10 7h3q3 0 3 3v4',
} satisfies Example;
