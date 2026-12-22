import { useEffect, useRef, useState, type DragEvent, type KeyboardEvent } from 'react';
import {
  Button,
  Checkbox,
  fittedView,
  IconButton,
  MenuBar,
  Notice,
  SegmentedControl,
  Slider,
  StatusBar,
  type MenuBarMenu,
} from '@slop2gether/react';
import { ApplyDialog } from './tideline-apply';
import { DevelopPanel, DevelopStage, type DevelopMode } from './tideline-develop';
import { ExportDialog } from './tideline-export';
import { Icon } from './tideline-icons';
import {
  compareLimit,
  CompareView,
  CullBar,
  Filters,
  LibraryGrid,
  SingleView,
  Strip,
} from './tideline-library';
import { styles } from './tideline-styles';
import { allPhotos, useTideline, type Tideline, type View } from './use-tideline';

const views = [
  { value: 'grid', label: 'Grid', key: 'G' },
  { value: 'single', label: 'Single', key: 'E' },
  { value: 'compare', label: 'Compare', key: 'C' },
  { value: 'develop', label: 'Develop', key: 'D' },
] as const;

const calendarMonths = 12;

type Dialogs = 'apply' | 'export' | undefined;

function useWorkspace() {
  const app = useTideline();
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [view, setView] = useState<View>('grid');
  const [mode, setMode] = useState<DevelopMode>('adjust');
  const [zoom, setZoom] = useState(fittedView);
  const [dialog, setDialog] = useState<Dialogs>();
  const focusStage = useRef(false);

  useEffect(() => {
    if (!focusStage.current) return;
    focusStage.current = false;
    root
      .current!.querySelector<HTMLElement>(
        '.tideline-main :is([role="option"][tabindex="0"], [data-stage])',
      )
      ?.focus({ preventScroll: true });
  }, [view, mode]);

  function go(next: View, { focus = true, ids = app.selectedIds } = {}) {
    if (next === view) return;
    focusStage.current = focus;
    // Compare similar frames right away when nothing else was selected.
    if (next === 'compare' && ids.length < 2) {
      const scene = app.visible.filter((photo) => photo.scene === app.current.scene);
      app.select(
        scene.slice(0, compareLimit).map(({ id }) => id),
        app.currentId,
      );
    }
    if (next === 'compare') setZoom(fittedView);
    setView(next);
  }

  function open(id: string) {
    app.visit(id);
    go('single');
  }

  function changeMode(next: DevelopMode) {
    setMode(mode === next ? 'adjust' : next);
  }

  function run(command: string) {
    const targets = view === 'grid' ? visibleSelection(app) : [app.current];
    const ids = targets.map(({ id }) => id);
    const advance = app.advance && view !== 'compare' && view !== 'develop';
    if (/^[0-5]$/.test(command)) return app.mark(ids, { stars: Number(command) }, advance);
    if (views.some(({ value }) => value === command)) return go(command as View);
    const commands: Record<string, () => void> = {
      pick: () => app.mark(ids, { flag: 'pick' }, advance),
      reject: () => app.mark(ids, { flag: 'reject' }, advance),
      unflag: () => app.mark(ids, { flag: undefined }, advance),
      undo: () => app.undo(true),
      redo: () => app.undo(false),
      all: () =>
        app.select(
          app.visible.map(({ id }) => id),
          app.currentId,
        ),
      advance: () => app.setAdvance(!app.advance),
      filters: () => app.changeFilter(allPhotos),
      open: () => input.current?.click(),
      export: () => setDialog('export'),
      apply: () => setDialog('apply'),
      crop: () => changeMode('crop'),
      split: () => changeMode('split'),
    };
    commands[command]?.();
  }

  return {
    app,
    root,
    input,
    view,
    go,
    open,
    mode,
    changeMode,
    zoom,
    setZoom,
    dialog,
    setDialog,
    run,
  };
}

type Workspace = ReturnType<typeof useWorkspace>;

function visibleSelection(app: Tideline) {
  return app.selected.filter((photo) => app.visible.includes(photo));
}

const letters: Record<string, string> = {
  p: 'pick',
  x: 'reject',
  u: 'unflag',
  g: 'grid',
  e: 'single',
  c: 'compare',
  d: 'develop',
};

function useShortcuts({ app, view, run }: Workspace) {
  return (event: KeyboardEvent<HTMLElement>) => {
    const target = event.target as HTMLElement;
    if (target.closest('dialog, [role="menubar"], [role="menu"]')) return;
    if (target.matches('input:not([type="radio"], [type="range"], [type="checkbox"]), textarea'))
      return;
    const key = event.key.toLowerCase();
    let command: string | undefined;
    if (event.ctrlKey || event.metaKey) {
      if (key === 'z') command = event.shiftKey ? 'redo' : 'undo';
      if (key === 'y') command = 'redo';
      if (key === 'e') command = 'export';
    } else if (!event.altKey) {
      command = letters[key] ?? (/^[0-5]$/.test(key) ? key : undefined);
      if (view === 'develop') command ??= { r: 'crop', b: 'split' }[key];
    }
    if (command) {
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat || command === 'undo' || command === 'redo') run(command);
      return;
    }
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step || view === 'grid' || event.shiftKey || !target.matches('[data-stage], button'))
      return;
    event.preventDefault();
    event.stopPropagation();
    if (view !== 'compare') return app.step(step);
    const { selected, currentId } = app;
    const compared = selected.slice(0, compareLimit);
    const next = compared[compared.findIndex(({ id }) => id === currentId) + step];
    if (next) app.select(app.selectedIds, next.id);
  };
}

function menus({ app, view, mode }: Workspace): MenuBarMenu[] {
  const { selected, advance, undoLabel, redoLabel, visible } = app;
  const developing = view === 'develop';
  const reason = { disabled: !developing, disabledReason: 'Open Develop first.' };
  return [
    {
      value: 'file',
      label: 'File',
      items: [
        { value: 'open', label: 'Open photos…' },
        { value: 'export', label: 'Export…', shortcut: ['Ctrl', 'E'] },
      ],
    },
    {
      value: 'edit',
      label: 'Edit',
      items: [
        {
          value: 'undo',
          label: undoLabel ? `Undo: ${undoLabel}` : 'Undo',
          disabled: !undoLabel,
          shortcut: ['Ctrl', 'Z'],
        },
        {
          value: 'redo',
          label: redoLabel ? `Redo: ${redoLabel}` : 'Redo',
          disabled: !redoLabel,
          shortcut: ['Ctrl', 'Shift', 'Z'],
        },
        { value: 'all', label: `Select all ${visible.length}`, separatorBefore: true },
        { value: 'apply', label: 'Apply settings to…', ...reason },
      ],
    },
    {
      value: 'photo',
      label: selected.length > 1 && view === 'grid' ? `${selected.length} photos` : 'Photo',
      items: [
        { value: 'pick', label: 'Pick', shortcut: ['P'] },
        { value: 'reject', label: 'Reject', shortcut: ['X'] },
        { value: 'unflag', label: 'Remove flag', shortcut: ['U'] },
        ...[5, 4, 3, 2, 1, 0].map((stars) => ({
          value: String(stars),
          label: stars ? `${stars} ${stars === 1 ? 'star' : 'stars'}` : 'No stars',
          shortcut: [String(stars)],
          separatorBefore: stars === 5,
        })),
        { value: 'advance', label: 'Next after rating', checked: advance, separatorBefore: true },
      ],
    },
    {
      value: 'view',
      label: 'View',
      items: [
        ...views.map(({ value, label, key }) => ({
          value,
          label,
          shortcut: [key],
          checked: view === value,
        })),
        {
          value: 'crop',
          label: 'Crop',
          checked: developing && mode === 'crop',
          shortcut: ['R'],
          separatorBefore: true,
          ...reason,
        },
        {
          value: 'split',
          label: 'Before and after',
          checked: developing && mode === 'split',
          shortcut: ['B'],
          ...reason,
        },
        { value: 'filters', label: 'Clear filters', separatorBefore: true },
      ],
    },
  ];
}

function Header({ workspace }: { workspace: Workspace }) {
  const { app, view, go, mode, run } = workspace;
  const { undoLabel, redoLabel } = app;
  return (
    <header className="tideline-header">
      <div>
        <strong className="tideline-optional">Tideline calendar</strong>
        <MenuBar label="Photo series" menus={menus(workspace)} onAction={run} />
        <span>
          <IconButton
            label={undoLabel ? `Undo: ${undoLabel}` : 'Undo'}
            title={undoLabel ? `Undo: ${undoLabel}` : 'Undo'}
            aria-disabled={!undoLabel}
            onClick={() => run('undo')}
          >
            <Icon name="undo" />
          </IconButton>
          <IconButton
            className="tideline-redo"
            label={redoLabel ? `Redo: ${redoLabel}` : 'Redo'}
            title={redoLabel ? `Redo: ${redoLabel}` : 'Redo'}
            aria-disabled={!redoLabel}
            onClick={() => run('redo')}
          >
            <Icon name="redo" />
          </IconButton>
          <Button
            className="tideline-optional"
            onClick={() => run('open')}
            loading={app.files.reading}
            title="Open photos"
          >
            <Icon name="open" />
            <span>Open photos</span>
          </Button>
          <Button variant="primary" aria-label="Export" onClick={() => run('export')}>
            <Icon name="export" />
            <span>Export</span>
          </Button>
        </span>
      </div>
      <div>
        <SegmentedControl
          label="View"
          value={view}
          onValueChange={(value) => go(value as View, { focus: false })}
          items={views.map(({ value, label }) => ({ value, label }))}
        />
        {(view === 'grid' || view === 'single') && <Filters app={app} />}
        {view === 'develop' && (
          <span className="tideline-modes">
            <Button aria-pressed={mode === 'crop'} title="Crop (R)" onClick={() => run('crop')}>
              <Icon name="crop" />
              <span>Crop</span>
            </Button>
            <Button
              aria-pressed={mode === 'split'}
              title="Before and after (B)"
              onClick={() => run('split')}
            >
              <Icon name="split" />
              <span>Before/after</span>
            </Button>
            <Button aria-haspopup="dialog" onClick={() => run('apply')}>
              <Icon name="apply" />
              <span>Apply to others…</span>
            </Button>
          </span>
        )}
      </div>
    </header>
  );
}

function Status({ workspace }: { workspace: Workspace }) {
  const { app } = workspace;
  const { photos, visible, selected, filter, message } = app;
  const picked = photos.filter(({ id }) => app.markOf(id).flag === 'pick').length;
  const hidden = selected.filter((photo) => !visible.includes(photo)).length;
  const filtered = filter.show !== 'all' || filter.stars > 0;
  return (
    <StatusBar
      documentStatus={message}
      activity={filtered ? `Filtered: ${visible.length} of ${photos.length} photos` : undefined}
      selection={
        <>
          <span>
            {selected.length} selected{hidden > 0 && ` (${hidden} hidden)`}
          </span>
          <span>
            {picked} of {calendarMonths} months picked
          </span>
        </>
      }
    />
  );
}

function Main({ workspace }: { workspace: Workspace }) {
  const { app, view, open, mode, zoom, setZoom } = workspace;
  const [size, setSize] = useState(13.5);
  const advance = (
    <label className="tideline-advance" title="Show the next photo after rating one">
      <Checkbox checked={app.advance} onChange={() => app.setAdvance(!app.advance)} />
      Auto-advance
    </label>
  );
  if (view === 'compare') return <CompareView app={app} zoom={zoom} setZoom={setZoom} />;
  if (view === 'develop') {
    return (
      <>
        <div className="tideline-stage">
          <DevelopStage app={app} mode={mode} zoom={zoom} setZoom={setZoom} />
          <Strip app={app} />
        </div>
        <DevelopPanel app={app} />
      </>
    );
  }
  if (view === 'single') {
    return (
      <div className="tideline-stage">
        <SingleView
          app={app}
          zoom={zoom}
          setZoom={setZoom}
          tools={
            <CullBar app={app} targets={[app.current]} steps>
              {advance}
            </CullBar>
          }
        />
        <Strip app={app} />
      </div>
    );
  }
  return (
    <div className="tideline-stage" style={{ '--tideline-size': `${size}rem` } as object}>
      <LibraryGrid
        app={app}
        open={open}
        compare={(ids) => {
          app.select(ids, ids[0]);
          workspace.go('compare', { ids });
        }}
      />
      <CullBar app={app} targets={visibleSelection(app)}>
        {advance}
        <Slider
          label="Thumbnail size"
          min={8}
          max={30}
          step={0.5}
          value={size}
          formatValue={(value) => `${Math.round((value / 13.5) * 100)}%`}
          onChange={(event) => setSize(event.currentTarget.valueAsNumber)}
        />
      </CullBar>
    </div>
  );
}

export function PhotoSeriesEditor() {
  const workspace = useWorkspace();
  const { app, root, input, view, mode, dialog, setDialog } = workspace;
  const { open, unreadable, dismiss } = app.files;
  const onShortcut = useShortcuts(workspace);
  const [dropping, setDropping] = useState(false);

  function drag(event: DragEvent) {
    if (!event.dataTransfer.types.includes('Files')) return;
    event.preventDefault();
    setDropping(event.type === 'dragover');
    if (event.type === 'drop') void open([...event.dataTransfer.files]);
  }

  return (
    <div
      ref={root}
      className="tideline"
      data-view={view}
      data-mode={view === 'develop' ? mode : undefined}
      data-dropping={dropping || undefined}
      onKeyDownCapture={onShortcut}
      onDragOver={drag}
      onDrop={drag}
      onDragLeave={drag}
    >
      <style>{styles}</style>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(event) => {
          const files = [...(event.currentTarget.files ?? [])];
          event.currentTarget.value = '';
          void open(files);
        }}
      />
      <Header workspace={workspace} />
      {unreadable.length > 0 && (
        <Notice
          variant="error"
          label={
            unreadable.length === 1
              ? '1 file was not opened'
              : `${unreadable.length} files were not opened`
          }
          onDismiss={dismiss}
        >
          {unreadable.join(', ')}. Choose JPEG, PNG, WebP or AVIF photos. Convert raw files first.
        </Notice>
      )}
      <div className="tideline-main">
        <Main workspace={workspace} />
      </div>
      <Status workspace={workspace} />
      <ApplyDialog app={app} open={dialog === 'apply'} onClose={() => setDialog(undefined)} />
      <ExportDialog app={app} open={dialog === 'export'} onClose={() => setDialog(undefined)} />
    </div>
  );
}
