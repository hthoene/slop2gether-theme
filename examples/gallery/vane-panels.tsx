import { useMemo } from 'react';
import {
  Button,
  FillStrokeControls,
  InspectorField,
  LayerList,
  ObjectAlignment,
  PathPointControls,
  Stack,
  TransformControls,
  type AlignmentCommand,
  type LayerListItem,
  type ShapePaint,
} from '@slop2gether/react';
import { metals, sheet } from './vane-art';
import { Thumbnail, changeOutline } from './vane-canvas';
import type { CombineCommand } from './vane-commands';
import { changeParts, entries, rename, type Drawing, type Entry } from './vane-document';
import { arrange, movePath, pathBounds, transformPath, windLeverage } from './vane-geometry';
import { drawingOf, finishDraft, record, select, type Update, type VaneState } from './vane-state';

type PanelProps = { state: VaneState; update: Update };

const arrangeLabels: Record<AlignmentCommand, string> = {
  left: 'Align left',
  centerX: 'Align centers',
  right: 'Align right',
  spaceX: 'Space across',
  top: 'Align top',
  centerY: 'Align middles',
  bottom: 'Align bottom',
  spaceY: 'Space down',
};

/** Ends a series, so the next change of the same kind becomes its own history step. */
export const settle = (state: VaneState): VaneState => {
  if (!state.steps[state.index].series) return state;
  const steps = state.steps.slice();
  steps[state.index] = { ...steps[state.index], series: undefined };
  return { ...state, steps };
};

function Paint({ state, update, chosen }: PanelProps & { chosen: readonly Entry[] }) {
  const value = chosen[0]?.part ?? state.paint;
  const { fill, stroke, strokeWidth } = value;
  const end = () => update(settle);
  function change(next: ShapePaint, property: keyof ShapePaint) {
    const label = { fill: 'Fill', stroke: 'Stroke', strokeWidth: 'Stroke width' }[property];
    const subject = chosen.length === 1 ? chosen[0].name : `${chosen.length} parts`;
    update((now) => {
      if (!chosen.length) return { ...now, paint: next };
      const ids = chosen.map(({ id }) => id);
      const drawing = changeParts(drawingOf(now), ids, (part) => ({
        ...part,
        [property]: next[property],
      }));
      return record(now, `${label} · ${subject}`, drawing, property + ids.join());
    });
  }
  return (
    <FillStrokeControls
      items={metals}
      value={{ fill, stroke, strokeWidth }}
      range={{ min: 1, max: 12, step: 1 }}
      formatWidth={(width) => width + ' mm'}
      onChange={change}
      onPointerDown={end}
      onPointerUp={end}
      onBlur={end}
    />
  );
}

export function ShapePanel({
  state,
  update,
  preview,
  onCombine,
}: PanelProps & { preview: Drawing | null; onCombine: (command: CombineCommand) => void }) {
  const drawing = drawingOf(state);
  const chosen = entries(drawing).filter((entry) => entry.selected);
  const free = chosen.filter((entry) => !entry.locked && !entry.hidden);
  const editable = free.length > 0 && free.length === chosen.length;
  const [first] = chosen;

  if (state.tool === 'pen') {
    return (
      <Stack>
        <PathPointControls
          mode="pen"
          unit="mm"
          path={state.draft}
          selection={state.points}
          onChange={(draft) => update((now) => ({ ...now, draft }))}
          onSelectionChange={(points) => update((now) => ({ ...now, points }))}
          onFinish={(path) => update((now) => finishDraft(now, path))}
        />
        <Paint state={state} update={update} chosen={[]} />
      </Stack>
    );
  }
  if (state.tool === 'points' && editable && chosen.length === 1) {
    const live = preview?.parts[first.id] ?? first.part;
    return (
      <Stack>
        <PathPointControls
          unit="mm"
          path={live.path}
          selection={state.points}
          onChange={(path, change) => update((now) => changeOutline(now, first, path, change))}
          onSelectionChange={(points) => update((now) => ({ ...now, points }))}
        />
        <Paint state={state} update={update} chosen={chosen} />
      </Stack>
    );
  }
  if (!chosen.length) {
    const drawingTool = state.tool === 'rectangle' || state.tool === 'ellipse';
    return drawingTool ? (
      <Paint state={state} update={update} chosen={[]} />
    ) : (
      <p className="vane-hint">
        Select a part to change its size and metal. Double-click it to reach its points.
      </p>
    );
  }

  const boxOf = (list: readonly Entry[]) => pathBounds(list.map(({ part }) => part.path));
  const box = boxOf(chosen);
  const shownBox = boxOf(entries(preview ?? drawing).filter((entry) => entry.selected));
  const boxes = chosen.map((entry) => boxOf([entry])!);
  const shifts = (command: AlignmentCommand) => arrange(boxes, command);
  return (
    <Stack>
      {chosen.length === 1 ? (
        <InspectorField
          key={first.id}
          label="Name"
          values={[first.name]}
          onValueChange={(name) =>
            update((now) =>
              record(now, 'Rename part', rename(drawingOf(now), first.id, name), 'name' + first.id),
            )
          }
        />
      ) : (
        <>
          <strong>{chosen.length} parts</strong>
          <div className="vane-combine">
            <Button disabled={!editable} onClick={() => onCombine('unite')}>
              <CombineIcon />
              Unite
            </Button>
            <Button disabled={!editable} onClick={() => onCombine('subtract')}>
              <CombineIcon subtract />
              Subtract
            </Button>
          </div>
          <ObjectAlignment
            label="Arrange parts"
            selectionCount={editable ? chosen.length : 0}
            onCommand={(command) => {
              const by = shifts(command);
              if (by.every(({ dx, dy }) => Math.abs(dx) + Math.abs(dy) < 1e-6)) return;
              const ids = chosen.map(({ id }) => id);
              const next = changeParts(drawing, ids, (part, id) => {
                const { dx, dy } = by[ids.indexOf(id)];
                return { ...part, path: movePath(part.path, dx, dy) };
              });
              update((now) => record(now, arrangeLabels[command], next));
            }}
          />
        </>
      )}
      {editable && <Paint state={state} update={update} chosen={chosen} />}
      {box && shownBox && box.width > 0 && box.height > 0 && (
        <TransformControls
          key={state.index + drawing.selectedIds.join()}
          labels={{
            x: 'Center X (mm)',
            y: 'Center Y (mm)',
            width: 'Width (mm)',
            height: 'Height (mm)',
          }}
          bounds={{ ...shownBox, angle: 0 }}
          minWidth={1}
          maxWidth={2000}
          disabled={!editable}
          onChange={(next) => {
            const ids = chosen.map(({ id }) => id);
            const changed = changeParts(drawing, ids, (part) => ({
              ...part,
              path: transformPath(part.path, { ...box, angle: 0 }, next),
            }));
            const name = chosen.length === 1 ? first.name : `${chosen.length} parts`;
            update((now) => record(now, 'Transform ' + name, changed));
          }}
        />
      )}
    </Stack>
  );
}

export function CombineIcon({ subtract }: { subtract?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path
        fill={subtract ? 'currentColor' : 'none'}
        strokeLinejoin="round"
        d={subtract ? 'M3 3h12v6H9v6H3z' : 'M3 3h12v6h6v12H9v-6H3z'}
      />
      {subtract && <path strokeDasharray="2.5 2.5" d="M9 9h12v12H9z" />}
    </svg>
  );
}

function withThumbnails(items: Drawing['layers'], drawing: Drawing): LayerListItem[] {
  return items.map((item) => ({
    ...item,
    ...(item.children
      ? { children: withThumbnails(item.children, drawing) }
      : { thumbnail: <Thumbnail part={drawing.parts[item.id]} /> }),
  }));
}

function plain(items: Drawing['layers']): LayerListItem[] {
  return items.map(({ children, ...item }) => ({
    ...item,
    thumbnail: undefined,
    ...(children && { children: plain(children) }),
  }));
}

export function PartsPanel({ state, update }: PanelProps) {
  const drawing = drawingOf(state);
  const items = useMemo(() => withThumbnails(drawing.layers, drawing), [drawing]);
  if (!items.length) return <p className="vane-hint">Draw the first part with the pen.</p>;
  return (
    <LayerList
      aria-label="Parts"
      items={items}
      selectedIds={drawing.selectedIds}
      onChange={(next) =>
        update((now) => {
          if (next.items === items) return select(now, next.selectedIds);
          const layers = plain(next.items);
          return record(now, 'Change parts list', { ...drawingOf(now), ...next, layers });
        })
      }
    />
  );
}

/** Tells whether the finished vane will point into the wind. */
export function WindCheck({ drawing }: { drawing: Drawing }) {
  const { front, behind } = useMemo(() => {
    const visible = entries(drawing).filter(({ hidden, part }) => !hidden && part.fill);
    return windLeverage(
      visible.map(({ part }) => part.path),
      sheet.spindle,
      sheet.height,
    );
  }, [drawing]);
  const total = front + behind;
  if (!total) return <div className="vane-wind">Draw a filled part to check it in the wind.</div>;
  const share = Math.round((behind / total) * 100);
  return (
    <div className="vane-wind">
      <strong>{share > 50 ? 'Points into the wind' : 'Turns its tail to the wind'}</strong>
      <span className="vane-balance" aria-hidden="true">
        <span style={{ inlineSize: 100 - share + '%' }} />
      </span>
      <span>
        Leverage {100 - share}% in front, {share}% behind the spindle
      </span>
    </div>
  );
}
