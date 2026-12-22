import { useEffect, useRef } from 'react';
import {
  Button,
  CommandPalette,
  IconButton,
  MenuBar,
  ResizablePanels,
  SegmentedControl,
  StatusBar,
  Toast,
} from '@slop2gether/react';
import { CodePane, ProblemsPane } from './treadle-code';
import { commandForKey, commandsFor, menusFrom, paletteFrom } from './treadle-commands';
import { FilesPane } from './treadle-files';
import { Icon, paths } from './treadle-icons';
import { NameDialog } from './treadle-name';
import { ResultPane } from './treadle-result';
import { treadleStyles } from './treadle-styles';
import { useTreadle, type Area, type Workspace } from './use-treadle';

function Panes({ app }: { app: Workspace }) {
  const { sizes } = app;
  const resize = (part: Partial<typeof sizes>) => app.change({ sizes: { ...sizes, ...part } });
  return (
    <ResizablePanels
      className="treadle-panes"
      firstLabel="Files"
      secondLabel="Code and result"
      size={sizes.side}
      minSize={0}
      maxSize={40}
      stackBelow={0}
      onSizeChange={(side) => resize({ side })}
    >
      <FilesPane app={app} />
      <ResizablePanels
        firstLabel="Code"
        secondLabel="Result"
        size={sizes.code}
        minSize={20}
        maxSize={100}
        stackBelow={0}
        onSizeChange={(code) => resize({ code })}
      >
        {/* Code above problems at any width. */}
        <ResizablePanels
          firstLabel="Editor"
          secondLabel="Problems"
          size={sizes.lower}
          minSize={30}
          maxSize={100}
          stackBelow={Infinity}
          onSizeChange={(lower) => resize({ lower })}
        >
          <CodePane app={app} />
          <ProblemsPane app={app} />
        </ResizablePanels>
        <ResultPane app={app} />
      </ResizablePanels>
    </ResizablePanels>
  );
}

function Status({ app }: { app: Workspace }) {
  const { problems, unsaved, stored } = app;
  const active = app.active && app.find(app.active);
  const caret = (active && app.carets[active.id]) || { line: 1, column: 1, carets: 1, selected: 0 };
  const count = unsaved.length;
  return (
    <StatusBar
      aria-label="Project status"
      documentStatus={
        count
          ? `${count} ${count === 1 ? 'file' : 'files'} with unsaved changes`
          : stored
            ? 'All changes saved in this browser'
            : 'Saved until you close this page'
      }
      activity={
        <Button onClick={() => app.command('nextProblem')} title="Next problem in file (F8)">
          {problems.length === 1 ? '1 problem' : `${problems.length || 'No'} problems`}
        </Button>
      }
      selection={
        active ? (
          <>
            {caret.carets > 1
              ? `${caret.carets} carets`
              : `Line ${caret.line}, column ${caret.column}`}
            {caret.selected > 0 && ` · ${caret.selected} selected`}
          </>
        ) : undefined
      }
    />
  );
}

/** The message leaves after a while. Moving onto it keeps it. */
function UndoToast({ app }: { app: Workspace }) {
  const { notice, dismiss, undo } = app;
  const shown = useRef(notice);
  if (notice) shown.current = notice;
  const held = useRef(false);
  const latest = useRef(dismiss);
  latest.current = dismiss;
  const id = notice?.id;
  useEffect(() => {
    if (!id) return;
    const timer = setInterval(() => held.current || latest.current(), 12_000);
    return () => clearInterval(timer);
  }, [id]);
  return (
    <Toast
      open={Boolean(notice)}
      onDismiss={dismiss}
      onPointerEnter={() => (held.current = true)}
      onPointerLeave={() => (held.current = false)}
      onFocus={() => (held.current = true)}
      onBlur={() => (held.current = false)}
      action={{ label: 'Undo', onClick: undo }}
    >
      {shown.current?.text ?? ''}
    </Toast>
  );
}

export function CodeWorkspace() {
  const app = useTreadle();
  const palette = useRef<HTMLDialogElement>(null);
  const commands = commandsFor(app, () => palette.current!.showModal());
  const act = (value: string) => {
    if (value.startsWith('open:')) app.edit(value.slice(5));
    else commands.find((command) => command.value === value)?.run();
  };
  const errors = app.problems.length;

  return (
    <div
      className="treadle"
      ref={app.root}
      data-area={app.area}
      onKeyDownCapture={(event) => {
        // Dialogs keep their own keys.
        if ((event.target as Element).closest('dialog')) return;
        const command = commandForKey(commands, event.nativeEvent);
        if (!command) return;
        event.preventDefault();
        event.stopPropagation();
        if (!command.disabled && !event.repeat) command.run();
      }}
    >
      <style>{treadleStyles}</style>
      <div className="treadle-window">
        <header className="treadle-header">
          <strong>Harbour towels</strong>
          <MenuBar label="Commands" menus={menusFrom(commands)} onAction={act} />
          <IconButton
            label="All commands and files"
            title="All commands and files (Ctrl+K)"
            aria-haspopup="dialog"
            onClick={() => palette.current!.showModal()}
          >
            <Icon path={paths.commands} />
          </IconButton>
        </header>
        <SegmentedControl
          className="treadle-areas"
          label="Area"
          value={app.area}
          onValueChange={(area) => app.setArea(area as Area)}
          items={[
            { value: 'files', label: 'Files' },
            { value: 'code', label: 'Code' },
            { value: 'problems', label: errors ? `Issues ${errors}` : 'Issues' },
            { value: 'result', label: 'Result' },
          ]}
        />
        <Panes app={app} />
        <UndoToast app={app} />
        <Status app={app} />
      </div>
      <CommandPalette
        ref={palette}
        label="Commands and files"
        items={paletteFrom(app, commands)}
        searchLabel="Search commands and files"
        onAction={act}
      />
      {app.question && <NameDialog app={app} question={app.question} />}
    </div>
  );
}
