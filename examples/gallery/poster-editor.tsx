import { useLayoutEffect, useRef, useState } from 'react';
import {
  Button,
  Checkbox,
  ColorField,
  ColorSwatches,
  DocumentTabs,
  EditHistory,
  FillStrokeControls,
  FontControls,
  InspectorField,
  LayerList,
  ObjectAlignment,
  PropertyInspector,
  Stack,
  StatusBar,
  Toolbar,
  TransformControls,
  ZoomableCanvas,
  type AlignmentCommand,
  type CanvasGuide,
  type LayerListState,
  type SelectionBox,
} from '@slop2gether/react';
import {
  addShape,
  arrange,
  changeInk,
  changePaint,
  changeText,
  concerts,
  duplicateShapes,
  editableShapes,
  layers,
  operations,
  removeShapes,
  selectionBounds,
  shapePaint,
  titleRanges,
  updateArtwork,
  type Ink,
  type Poster,
  type PosterText,
} from './poster-art';
import { defaultBox, isShape, PosterCanvas, type Tool } from './poster-canvas';
import { rotationSide, selectionFrame, transformSelection } from './poster-geometry';

const tools = {
  Move: 'M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4M18 8l4 4-4 4',
  Select: 'M8 4h3m4 0h3m3 0v3m0 4v3m0 4v2h-3m-4 0h-3m-4 0H3v-3m0-4v-3m0-4V4h1',
  Fill: 'M3 3l9 9M2 13l10-10 8 8-10 10zM4 12h14M21 15q-4 6 0 6t0-6z',
  Sample: 'M16 4l4 4M12 8l5 5M13 9L4 18l-1 4 4-1 9-9M14 9l5-6a2 2 0 0 1 3 3l-6 5',
  Rectangle: 'M2 5h20v14H2z',
  Ellipse: 'M22 12a10 7 0 1 1-20 0a10 7 0 1 1 20 0',
  Pan:
    'M8 12V5a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v7-4' +
    'a1.5 1.5 0 0 1 3 0v7a7 7 0 0 1-7 7h-1c-3 0-5-3-9-10a2 2 0 0 1 3-2z',
};

function openPoster(name: string, poster = concerts[name]) {
  return {
    steps: [{ id: '0', label: 'Open ' + name, poster }],
    index: 0,
    saved: poster,
    tool: 'Move' as Tool,
    ink: 'Cobalt' as Ink,
    guides: [] as CanvasGuide[],
    snapping: true,
  };
}

type FileState = ReturnType<typeof openPoster>;

function dirty(file: FileState) {
  return (
    file.steps[file.index].poster.items !== file.saved.items ||
    file.steps[file.index].poster.art !== file.saved.art
  );
}

function download(name: string, canvas: SVGSVGElement) {
  const svg = canvas.cloneNode(true) as SVGSVGElement;
  svg.querySelector('[data-selection]')?.remove();
  for (const key of ['role', 'tabindex', 'style', 'aria-label']) svg.removeAttribute(key);
  svg.querySelectorAll('[cursor]').forEach((node) => node.removeAttribute('cursor'));
  svg.setAttribute('font-family', 'Mona Sans, sans-serif');
  // Pasted control characters outside the XML character set would invalidate the whole file.
  const data = new XMLSerializer()
    .serializeToString(svg)
    .replace(/[^\t\n\r\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, '\uFFFD');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([data], { type: 'image/svg+xml' }));
  link.download = name + '.svg';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function changeLabel(before: Poster, after: LayerListState) {
  const previous = layers(before);
  const next = layers(after);
  for (const layer of next) {
    const old = previous.find((item) => item.id === layer.id)!;
    const label = before.art[layer.id].label;
    if (old.hidden !== layer.hidden) return (layer.hidden ? 'Hide ' : 'Show ') + label;
    if (old.locked !== layer.locked) return (layer.locked ? 'Lock ' : 'Unlock ') + label;
  }
  function count(items: LayerListState['items']): number {
    return items.reduce((total, item) => total + 1 + count(item.children ?? []), 0);
  }
  const difference = count(after.items) - count(before.items);
  if (difference !== 0) return difference > 0 ? 'Group layers' : 'Ungroup layers';
  return after.selectedIds.some((id) => !before.art[id]) ? 'Arrange group' : 'Reorder layers';
}

type WorkspaceProps = {
  name: string;
  file: FileState;
  update: (changes: Partial<FileState>) => void;
};

function PosterTools({ file, update }: Pick<WorkspaceProps, 'file' | 'update'>) {
  const { tool } = file;
  return (
    <Toolbar
      label="Poster tools"
      className="poster-tools"
      style={{ flex: '0 1 42rem', alignItems: 'center' }}
      groups={[
        {
          id: 'tools',
          label: 'Tools',
          items: (Object.keys(tools) as Tool[]).map((id) => ({
            id,
            label: id,
            pressed: id === tool,
            onClick: () => update({ tool: id }),
            icon: (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
                strokeLinecap="round"
              >
                <path d={tools[id]} />
              </svg>
            ),
          })),
        },
      ]}
    />
  );
}

function History({ name, file, update }: WorkspaceProps) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const current = ref.current?.querySelector<HTMLElement>('[aria-current="step"]');
    const list = ref.current?.querySelector('ol');
    if (!current || !list) return;
    const row = current.getBoundingClientRect();
    const area = list.getBoundingClientRect();
    if (row.bottom > area.bottom) list.scrollTop += row.bottom - area.bottom;
    if (row.top < area.top) list.scrollTop += row.top - area.top;
  }, [file.index]);
  return (
    <EditHistory
      ref={ref}
      className="poster-history"
      aria-label={name + ' history'}
      steps={file.steps}
      currentId={String(file.index)}
      onChange={(id) => update({ index: Number(id) })}
    />
  );
}

const textFields = [
  ['artist', 'Artist'],
  ['venue', 'Venue / series'],
  ['date', 'Date'],
  ['time', 'Time'],
] as const;

const fontLabels = {
  fontSize: 'title size',
  fontWeight: 'title weight',
  letterSpacing: 'letter spacing',
};

function usePosterEdit({ file, update }: Pick<WorkspaceProps, 'file' | 'update'>) {
  const { poster } = file.steps[file.index];
  const editing = useRef<{ before: FileState; last: Poster } | null>(null);
  const endEdit = () => (editing.current = null);

  function commit(label: string, change: (original: Poster) => Poster) {
    const before = editing.current?.last === poster ? editing.current.before : file;
    const original = before.steps[before.index].poster;
    const next = change(original);
    if (next === original) {
      endEdit();
      update({ steps: before.steps, index: before.index });
      return;
    }
    editing.current = { before, last: next };
    const index = before.index + 1;
    const step = { id: String(index), label, poster: next };
    update({ steps: [...before.steps.slice(0, index), step], index });
  }

  return { poster, commit, endEdit };
}

function inkChoices(poster: Poster) {
  return Object.entries(poster.inks).map(([id, color]) => ({ id, label: id, color }));
}

function PosterInks({ file, update }: Pick<WorkspaceProps, 'file' | 'update'>) {
  const { poster, commit, endEdit } = usePosterEdit({ file, update });
  const { ink } = file;
  return (
    <Stack direction="row" align="start" style={{ gap: 'var(--s2g-space-4)' }}>
      <Stack className="poster-inks" gap="small" style={{ flex: '2 1 23rem' }}>
        <strong>Fill ink</strong>
        <ColorSwatches
          aria-label="Fill ink"
          items={inkChoices(poster)}
          value={ink}
          onValueChange={(id) =>
            update({ ink: id as Ink, tool: isShape(file.tool) ? file.tool : 'Fill' })
          }
        />
      </Stack>
      <div
        style={{ flex: '1 1 19rem' }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) endEdit();
        }}
        onBeforeToggle={endEdit}
      >
        <ColorField
          key={ink}
          label={'Edit ' + ink}
          pickerLabel={'Mix ' + ink}
          value={poster.inks[ink]}
          hint="Updates every layer using this ink."
          onFocus={endEdit}
          onValueChange={(color) =>
            commit('Edit ' + ink + ' ink', (original) => changeInk(original, ink, color))
          }
        />
      </div>
    </Stack>
  );
}

const paintLabels = { fill: 'Fill', stroke: 'Stroke', strokeWidth: 'Stroke width' };

function ShapeFields({ id, ...props }: Pick<WorkspaceProps, 'file' | 'update'> & { id: string }) {
  const { poster, commit, endEdit } = usePosterEdit(props);
  const plate = poster.art[id];
  const locked = layers(poster).some((layer) => layer.id === id && layer.locked);
  return (
    <PropertyInspector
      aria-label="Shape properties"
      summary={plate.label + (locked ? ' · Locked' : '')}
    >
      <FillStrokeControls
        items={inkChoices(poster)}
        style={{
          padding: '0 var(--s2g-space-4) var(--s2g-space-4)',
          '--s2g-color-swatches-width': 'max(3.625rem, 22%)',
        }}
        value={shapePaint(plate)}
        disabled={locked}
        onBlur={(event) => {
          // A track click can change the range before the previous swatch loses focus.
          if (event.target instanceof HTMLInputElement) endEdit();
        }}
        onPointerDown={endEdit}
        onPointerUp={endEdit}
        onPointerCancel={endEdit}
        onKeyDown={(event) => {
          if (event.ctrlKey || event.metaKey) endEdit();
        }}
        onChange={(value, property) => {
          commit(paintLabels[property] + ' · ' + plate.label, (original) =>
            changePaint(original, id, value),
          );
          if (property !== 'strokeWidth') endEdit();
        }}
      />
    </PropertyInspector>
  );
}

function PosterFields(props: Pick<WorkspaceProps, 'file' | 'update'>) {
  const { poster, commit, endEdit } = usePosterEdit(props);
  function write<K extends keyof PosterText>(field: K, label: string, value: PosterText[K]) {
    commit('Edit ' + label.toLowerCase(), (original) => {
      const unchanged =
        typeof value === 'string'
          ? value === original.text[field]
          : value.fontSize === original.text.font.fontSize &&
            value.fontWeight === original.text.font.fontWeight &&
            value.letterSpacing === original.text.font.letterSpacing;
      return unchanged ? original : changeText(original, field, value);
    });
  }
  const stack = layers(poster);
  const locked = (id: string) => stack.some((layer) => layer.id === id && layer.locked);

  return (
    <PropertyInspector aria-label="Poster text" summary="Poster text" onBlur={endEdit}>
      <Stack gap="small" style={{ padding: '0 var(--s2g-space-4) var(--s2g-space-4)' }}>
        <InspectorField
          label="Title"
          values={[poster.text.title]}
          disabled={locked('title')}
          onValueChange={(value) => write('title', 'Title', value)}
        />
        <svg
          className="poster-title-preview"
          aria-hidden="true"
          viewBox="-24 -20 480 168"
          fill={poster.inks[poster.art.title.ink]}
          style={{ background: poster.inks[poster.art.paper.ink] }}
        >
          {poster.art.title.art}
        </svg>
        <FontControls
          aria-label="Title typography"
          value={poster.text.font}
          ranges={titleRanges}
          disabled={locked('title')}
          onKeyDown={(event) => {
            if (event.ctrlKey || event.metaKey) endEdit();
          }}
          onPointerDown={endEdit}
          onPointerUp={endEdit}
          onPointerCancel={endEdit}
          onChange={(font, property) => write('font', fontLabels[property], font)}
        />
        {textFields.map(([field, label]) => (
          <InspectorField
            key={field}
            label={label}
            values={[poster.text[field]]}
            disabled={locked('billing')}
            onValueChange={(value) => write(field, label, value)}
          />
        ))}
      </Stack>
    </PropertyInspector>
  );
}

function Workspace({ name, file, update }: WorkspaceProps) {
  const canvas = useRef<SVGSVGElement>(null);
  const [move, setMove] = useState<{ dx: number; dy: number; snap: string }>();
  const { steps, index, tool, ink } = file;
  const { poster } = steps[index];
  const [marquee, setMarquee] = useState<string[] | null>(null);
  const selection = selectionBounds(poster);
  const [preview, setPreview] = useState<SelectionBox | null>(null);
  const locked = selection.some((item) => item.locked);
  const selected = marquee
    ? marquee.length + ' selected'
    : selection.length === 1
      ? (poster.art[selection[0].id]?.label ?? 'Group')
      : selection.length + ' selected';
  const display = marquee
    ? { ...poster, selectedIds: marquee }
    : preview
      ? transformSelection(poster, selection, preview)
      : poster;
  const visibleSelection = marquee || preview ? selectionBounds(display) : selection;
  const marqueeBounds =
    marquee && visibleSelection.length ? selectionFrame(display, visibleSelection) : undefined;
  const frame = selection.length ? selectionFrame(poster, selection) : undefined;
  const size = frame
    ? {
        bounds: marqueeBounds ?? preview ?? frame,
        minWidth: 1,
        maxWidth: 4096,
        disabled: locked || !!marquee,
        onChange: (bounds: SelectionBox) => {
          if (locked) return;
          const subject = selection.length === 1 ? selected : 'selection';
          const action =
            bounds.angle !== frame.angle
              ? 'Rotate '
              : bounds.width !== frame.width
                ? 'Resize '
                : 'Move ';
          const next = transformSelection(poster, selection, bounds);
          const outlined = selection
            .flatMap((box) => box.ids)
            .filter((id) => next.art[id].strokeWidth);
          edit(action + subject, outlined.length ? updateArtwork(next, next.art, outlined) : next);
        },
      }
    : undefined;
  const commands = Object.keys(operations) as AlignmentCommand[];
  const shapes = editableShapes(poster);
  const subject = shapes.length === 1 ? poster.art[shapes[0]].label : 'shapes';
  const scope = shapes.length > 1 ? 'shapes' : 'shape';
  const [id] = poster.selectedIds;
  const shape = poster.selectedIds.length === 1 && poster.art[id]?.shape;
  function duplicate() {
    if (!shapes.length) return;
    edit('Duplicate ' + subject, duplicateShapes(poster, shapes), 'Move');
  }
  function remove() {
    if (!shapes.length) return;
    edit('Remove ' + subject, removeShapes(poster, shapes));
  }
  function insert(box: SelectionBox) {
    if (!isShape(tool)) return;
    const next = addShape(poster, tool, ink, box);
    edit('Add ' + next.items[0].label, next, 'Move');
    canvas.current?.focus({ preventScroll: true });
  }
  function edit(label: string, next: Poster, tool = file.tool) {
    const step = { id: String(index + 1), label, poster: next };
    update({ steps: [...steps.slice(0, index + 1), step], index: index + 1, tool });
  }
  function select(selectedIds: readonly string[], tool = file.tool) {
    const next = steps.slice();
    next[index] = { ...steps[index], poster: { ...poster, selectedIds } };
    update({ steps: next, tool });
  }

  return (
    <div
      className="poster-workspace"
      onKeyDown={(event) => {
        if (event.defaultPrevented || event.altKey) return;
        if (
          event.key === 'Delete' &&
          !event.repeat &&
          shapes.length &&
          (event.target === canvas.current ||
            (event.target instanceof Element && event.target.closest('[data-layer]')))
        ) {
          event.preventDefault();
          remove();
          canvas.current?.focus({ preventScroll: true });
          return;
        }
        if (!(event.ctrlKey || event.metaKey)) return;
        if (event.target instanceof HTMLInputElement && event.target.type !== 'range') return;
        const key = event.key.toLowerCase();
        if (key === 'd' && !event.shiftKey && shapes.length) {
          event.preventDefault();
          if (!event.repeat) duplicate();
          canvas.current?.focus({ preventScroll: true });
        }
        if (key === 's') {
          event.preventDefault();
          update({ saved: poster });
        }
        if (key === 'z' || key === 'y') {
          event.preventDefault();
          const target = index + (key === 'y' || event.shiftKey ? 1 : -1);
          if (steps[target]) update({ index: target });
        }
      }}
    >
      <Stack>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 'var(--s2g-space-2)',
          }}
        >
          <PosterTools file={file} update={update} />
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 'var(--s2g-space-2)',
              marginInlineStart: 'auto',
            }}
          >
            <Button aria-disabled={!dirty(file)} onClick={() => update({ saved: poster })}>
              Save
            </Button>
            <Button variant="primary" onClick={() => download(name, canvas.current!)}>
              Export SVG
            </Button>
          </div>
        </div>
        <PosterInks file={file} update={update} />
        <div
          style={{
            display: 'flex',
            alignItems: 'start',
            flexWrap: 'wrap',
            gap: 'var(--s2g-space-4)',
          }}
        >
          <div style={{ flex: '2 1 23rem', minWidth: 0 }}>
            <div className="poster-dimensions">
              {isShape(tool) ? (
                <div className="poster-insert">
                  <Button onClick={() => insert(defaultBox())}>Insert centered</Button>
                  <span>Drag or tap on the poster</span>
                </div>
              ) : null}
              <div className="poster-snapping">
                <label className="s2g-choice">
                  <Checkbox
                    checked={file.snapping}
                    onChange={(event) => update({ snapping: event.currentTarget.checked })}
                  />
                  Snap to guides
                </label>
                <output aria-label="Snapped at">{move?.snap}</output>
              </div>
            </div>
            <ZoomableCanvas
              className="poster-view"
              width={480}
              height={640}
              label={name + ' view'}
              labels={{
                instructions:
                  'Use arrow keys to pan, + or − to zoom, 0 to fit or 1 for 100%. ' +
                  'Select Pan to drag or pinch over layers.',
              }}
              guides={{ value: file.guides, onChange: (guides) => update({ guides }) }}
              onPointerDownCapture={(event) => {
                if (!event.isPrimary && tool !== 'Pan') event.stopPropagation();
              }}
            >
              <PosterCanvas
                canvas={canvas}
                name={name}
                poster={display}
                selection={visibleSelection}
                frame={
                  !marquee && tool === 'Move' && size && !locked
                    ? {
                        ...size,
                        rotationSide: frame && rotationSide(frame),
                        onPreview: setPreview,
                        onChange: (bounds) => {
                          size.onChange(bounds);
                          canvas.current?.focus({ preventScroll: true });
                        },
                      }
                    : undefined
                }
                guides={file.snapping ? file.guides : []}
                onMove={setMove}
                tool={tool}
                ink={ink}
                insert={insert}
                sample={(color) => update({ ink: color, tool: 'Fill' })}
                previewSelection={setMarquee}
                select={(ids) => select(ids, tool === 'Select' ? 'Move' : tool)}
                edit={edit}
              />
            </ZoomableCanvas>
            <ObjectAlignment
              label="Arrange selected layers"
              selectionCount={selection.length}
              disabledCommands={commands.filter((command) => !arrange(poster, selection, command))}
              onCommand={(command) => {
                const next = arrange(poster, selection, command);
                if (next) edit(operations[command][2], next);
              }}
            />
            <StatusBar
              documentStatus={dirty(file) ? 'Unsaved changes' : 'Saved for this session'}
              activity={
                isShape(tool)
                  ? `Draw a ${ink} ${tool.toLowerCase()} · Escape cancels`
                  : marquee || tool === 'Select'
                    ? 'Enclose whole layers · Escape or drag back to cancel'
                    : tool === 'Move'
                      ? locked || !size
                        ? 'Select an unlocked layer to edit'
                        : 'Corners resize · Round handle rotates · Arrows move'
                      : tool === 'Pan'
                        ? 'Drag to pan, tap to center or pinch to zoom'
                        : tool === 'Sample'
                          ? 'Pick ink from artwork'
                          : `Fill with ${ink}`
              }
              selection={selected + (!marquee && locked ? ' · Locked' : '')}
            />
          </div>
          <div style={{ flex: '1 1 19rem', minWidth: 0 }}>
            <Stack>
              {size && !isShape(tool) && (
                <TransformControls
                  key={JSON.stringify(poster.selectedIds)}
                  {...size}
                  bounds={
                    move
                      ? { ...size.bounds, x: size.bounds.x + move.dx, y: size.bounds.y + move.dy }
                      : size.bounds
                  }
                />
              )}
              {shape ? (
                <ShapeFields key={id} id={id} file={file} update={update} />
              ) : (
                <PosterFields file={file} update={update} />
              )}
              <Stack direction="row" align="center" justify="space-between">
                <strong>Layers</strong>
                <Stack direction="row" gap="small">
                  <Button
                    aria-label={'Duplicate ' + scope}
                    aria-keyshortcuts="Control+D Meta+D"
                    title="Duplicate selected shapes (Ctrl+D or ⌘D)"
                    aria-disabled={!shapes.length}
                    onClick={duplicate}
                  >
                    Duplicate
                  </Button>
                  <Button
                    aria-label={'Remove ' + scope}
                    aria-disabled={!shapes.length}
                    onClick={remove}
                  >
                    Remove
                  </Button>
                </Stack>
              </Stack>
              <LayerList
                aria-label={name + ' layers'}
                items={poster.items}
                selectedIds={display.selectedIds}
                onChange={(next) =>
                  next.items === poster.items
                    ? select(next.selectedIds)
                    : edit(changeLabel(poster, next), { ...poster, ...next })
                }
              />
              <strong>History</strong>
              <History name={name} file={file} update={update} />
            </Stack>
          </div>
        </div>
      </Stack>
    </div>
  );
}

export function PosterEditor() {
  const names = Object.keys(concerts);
  const tabs = useRef<HTMLDivElement>(null);
  const [files, setFiles] = useState(() =>
    Object.fromEntries(names.map((name) => [name, openPoster(name)])),
  );
  const [order, setOrder] = useState(names);
  const [current, setCurrent] = useState<string | undefined>(names[0]);
  return (
    <Stack>
      <style>{`
        .poster-workspace {container: poster / inline-size;}
        .poster-title-preview {width: 100%; max-height: 7rem;}
        @container poster (width >= 43rem) {
          .poster-title-preview {display: none;}
        }
        .poster-view {--s2g-zoomable-canvas-height: clamp(20rem, 70vw, 36rem);}
        .poster-view .s2g-zoomable-canvas-artwork {overflow: visible;}
        .poster-workspace:has(.s2g-property-inspector:focus-within)
          :is(.s2g-selection-frame, [data-selection]) {
          visibility: hidden;
        }
        .poster-dimensions {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: var(--s2g-space-2) var(--s2g-space-4);
          margin-bottom: var(--s2g-space-2);
        }
        .poster-insert {flex: 1 1 19rem;}
        .poster-insert {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: var(--s2g-space-2);
          font-size: var(--s2g-font-size-sm);
          min-block-size: calc(1lh + var(--s2g-space-1) + var(--s2g-control-height));
        }
        .poster-insert span {flex: 1 1 7rem;}
        .poster-snapping {
          flex: 1 1 16rem;
          display: grid;
          grid-template-columns: auto 14ch;
          justify-content: space-between;
          align-items: center;
          gap: var(--s2g-space-2);
          font-size: var(--s2g-font-size-sm);
          font-variant-numeric: tabular-nums;
        }
        .poster-snapping output {text-align: end;}
        .poster-inks {container-type: inline-size;}
        .poster-inks > strong {
          line-height: var(--s2g-line-height-tight);
          font-weight: var(--s2g-weight-semibold);
        }
        @container (width < 31.25rem) {
          .poster-inks > .s2g-color-swatches {--s2g-color-swatches-width: max(5rem, 30%);}
        }
        .poster-tools {container-type: inline-size;}
        .poster-tools > [role="group"] {flex: auto; justify-content: space-evenly;}
        @container (width < 41rem) {
          .poster-tools > [role="group"]:first-child {flex: 1 1 100%;}
          .poster-tools > [role="group"]:first-child button {
            flex: 1 1 auto;
            flex-direction: column;
            padding-inline: var(--s2g-space-1);
          }
        }
        @container (width < 31rem) {
          .poster-tools > [role="group"]:first-child button {flex-basis: 22%;}
          .poster-tools > [role="group"]:first-child button:nth-child(n + 5) {flex-basis: 28%;}
          .poster-tools > [role="group"]:first-child button:nth-child(5) {flex-basis: 35%;}
        }
        .poster-history ol {max-block-size: 11rem; overflow: auto;}
      `}</style>
      <DocumentTabs
        ref={tabs}
        label="Silt Hall posters"
        items={order.map((name) => ({
          value: name,
          label: name + '.svg',
          dirty: dirty(files[name]),
          panel: (
            <Workspace
              name={name}
              file={files[name]}
              update={(changes) =>
                setFiles((prev) => ({
                  ...prev,
                  [name]: { ...prev[name], ...changes },
                }))
              }
            />
          ),
        }))}
        value={current}
        onValueChange={setCurrent}
        onReorder={setOrder}
        onClose={(name, next) => {
          const saved = files[name].saved;
          setFiles({
            ...files,
            [name]: openPoster(name, saved),
          });
          setOrder(order.filter((id) => id !== name));
          setCurrent(next);
        }}
        empty="All posters closed."
      />
      {names
        .filter((name) => !order.includes(name))
        .map((name) => (
          <Button
            key={name}
            onClick={() => {
              setOrder([...order, name]);
              setCurrent(name);
              requestAnimationFrame(() =>
                tabs.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus(),
              );
            }}
          >
            Reopen {name}
          </Button>
        ))}
    </Stack>
  );
}
