import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
} from 'react';
import {
  ActionMenu,
  DrawingSurface,
  DrawingTools,
  MobileAppBar,
  ZoomableCanvas,
  useDrawingHistory,
  type DrawingToolKind,
  type DrawingToolset,
} from '@slop2gether/react';
import { strokeCount, type Page } from './burl-book';
import { Layers } from './burl-layers';
import { pageActions, type PageAction } from './burl-pages';
import { Sheet } from './burl-paper';
import type { Desk } from './burl-storage';
import type { Notify } from './mobile-sketchbook';

const toolKeys: Record<string, DrawingToolKind> = {
  p: 'pencil',
  i: 'ink',
  w: 'wash',
  e: 'eraser',
};

/** Tools stand at the side as soon as the page keeps enough width next to them. */
function useSideTools(root: RefObject<HTMLDivElement | null>) {
  const [aside, setAside] = useState(false);
  useLayoutEffect(() => {
    const node = root.current!;
    const measure = () =>
      setAside(node.clientWidth >= 640 || node.clientWidth > node.clientHeight * 1.1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [root]);
  return aside;
}

/** Keeps the controls away between quick strokes instead of flashing them after each one. */
function useBusy() {
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return {
    busy,
    setDrawing(drawing: boolean) {
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setBusy(drawing), drawing ? 120 : 350);
    },
  };
}

function resize(tools: DrawingToolset, by: number): DrawingToolset {
  const settings = tools.settings[tools.active];
  const size = Math.max(1, Math.min(160, Math.round(settings.size * by * 2) / 2 || 1));
  return {
    ...tools,
    settings: { ...tools.settings, [tools.active]: { ...settings, size } },
  };
}

type DeskProps = {
  page: Page;
  desk: Desk;
  setDesk: (desk: Partial<Omit<Desk, 'order'>>) => void;
  update: (page: Partial<Page>) => void;
  act: (action: PageAction, page: Page) => void;
  back: () => void;
  notify: Notify;
  tools: DrawingToolset;
  setTools: (tools: DrawingToolset) => void;
};

export function DrawingDesk(props: DeskProps) {
  const { page, desk, setDesk, update, act, back, notify, tools, setTools } = props;
  const root = useRef<HTMLDivElement>(null);
  const aside = useSideTools(root);
  const { busy, setDrawing } = useBusy();
  const history = useDrawingHistory(page.drawing);
  const { drawing, change, undo, redo } = history;
  const [chosen, setChosen] = useState(drawing.layers[0].id);
  const layerId = drawing.layers.some(({ id }) => id === chosen) ? chosen : drawing.layers[0].id;
  const { width, height } = drawing;

  const save = useRef(update);
  useLayoutEffect(() => {
    save.current = update;
  });
  const saved = useRef(page.drawing);
  useEffect(() => {
    if (saved.current === drawing) return;
    saved.current = drawing;
    save.current({ drawing });
  }, [drawing]);

  // The page's tile or the dialog is gone now. From here arrows and tool keys work right away.
  useEffect(() => {
    const canvas = root.current?.querySelector<HTMLElement>('.s2g-zoomable-canvas-viewport');
    canvas?.focus({ preventScroll: true });
  }, []);

  function onKeyDown(event: KeyboardEvent) {
    const typing = (event.target as Element).closest(
      'input:not([type=range]), textarea, [popover]',
    );
    if (event.defaultPrevented || typing) return;
    const key = event.key.toLowerCase();
    const command = event.ctrlKey || event.metaKey;
    if (command && (key === 'z' || key === 'y')) {
      event.preventDefault();
      if (key === 'y' || event.shiftKey) redo();
      else undo();
    } else if (!command && !event.altKey && Object.hasOwn(toolKeys, key)) {
      setTools({ ...tools, active: toolKeys[key] });
    } else if (key === '[' || key === ']') {
      setTools(resize(tools, key === ']' ? 1.25 : 0.8));
    }
  }

  const menu = [
    ...pageActions().slice(0, -1),
    {
      value: 'side',
      label: 'Drawing hand',
      selectedValue: desk.side,
      separatorBefore: true,
      options: [
        { value: 'left', label: 'Right' },
        { value: 'right', label: 'Left' },
      ],
    },
    { value: 'fingers', label: 'Draw with fingers', checked: desk.fingers !== 'move' },
    ...pageActions().slice(-1),
  ];

  function choose(value: string) {
    if (value === 'left' || value === 'right') setDesk({ side: value });
    else if (value === 'fingers') setDesk({ fingers: desk.fingers === 'move' ? 'draw' : 'move' });
    else act(value as PageAction, { ...page, drawing });
  }

  return (
    <div
      ref={root}
      className="burl-desk"
      data-tools={aside ? desk.side : 'bottom'}
      data-busy={busy || undefined}
      onKeyDown={onKeyDown}
    >
      <MobileAppBar
        heading={page.name}
        headingAs="h3"
        back={{ label: 'All pages', onClick: back }}
        actions={
          <>
            <Layers
              page={page}
              drawing={drawing}
              layerId={layerId}
              select={setChosen}
              change={change}
              setPhotoOpacity={(opacity) => update({ photo: { ...page.photo!, opacity } })}
            />
            <ActionMenu label="Page and settings" iconOnly items={menu} onAction={choose} />
          </>
        }
      />
      <ZoomableCanvas
        className="burl-canvas"
        width={width}
        height={height}
        label={page.name}
        artworkGestures
        floatingControls
      >
        <Sheet page={page} />
        <DrawingSurface
          label={`${page.name}, ${strokeCount(drawing)} strokes`}
          drawing={drawing}
          onChange={(next) => change(next)}
          tools={tools}
          layerId={layerId}
          fingers={desk.fingers}
          onDrawingChange={setDrawing}
          onUndo={undo}
          onRedo={redo}
          onPen={() => {
            if (desk.fingers !== 'auto') return;
            setDesk({ fingers: 'move' });
            notify({
              message: 'Your pen draws now. Fingers move the page.',
              action: { label: 'Draw with both', onClick: () => setDesk({ fingers: 'draw' }) },
            });
          }}
          onBlocked={(reason, layer) =>
            notify({
              message: `“${layer.label}” is ${reason}, so nothing was drawn.`,
              action: {
                label: reason === 'hidden' ? 'Show layer' : 'Unlock layer',
                onClick: () =>
                  change((current) => ({
                    ...current,
                    layers: current.layers.map((entry) =>
                      entry.id === layer.id ? { ...entry, hidden: false, locked: false } : entry,
                    ),
                  })),
              },
            })
          }
        />
      </ZoomableCanvas>
      <DrawingTools
        className="burl-dock"
        tools={tools}
        onToolsChange={setTools}
        orientation={aside ? 'vertical' : 'horizontal'}
        mirrored={desk.side === 'right'}
        onUndo={undo}
        onRedo={redo}
        canUndo={history.canUndo}
        canRedo={history.canRedo}
      />
    </div>
  );
}
