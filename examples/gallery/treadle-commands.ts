import type { ActionMenuItem, CommandPaletteProps, MenuBarProps } from '@slop2gether/react';
import { fileName } from './treadle-check';
import { zipFiles } from './tideline-zip';
import type { Workspace } from './use-treadle';

type Menu = 'File' | 'Edit' | 'View' | 'Go' | 'Run';
type Command = Omit<ActionMenuItem, 'children' | 'shortcut'> & {
  menu: Menu;
  keys?: string[];
  run: () => void;
  keywords?: string;
};

async function download({ files }: Workspace) {
  const parts = files.map(({ path, text }) => ({
    name: 'harbour-towels/' + path,
    blob: new Blob([text]),
  }));
  const link = document.createElement('a');
  link.href = URL.createObjectURL(await zipFiles(parts));
  link.download = 'harbour-towels.zip';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}

export function commandsFor(app: Workspace, openPalette: () => void): Command[] {
  const { sizes, change, runner } = app;
  const active = app.active ? app.find(app.active) : undefined;
  const name = active && fileName(active.path);
  const dirty = active && active.text !== active.saved;
  const none = { disabled: !active };
  const running = runner.state === 'running';
  const resize = (part: Partial<typeof sizes>) => change({ sizes: { ...sizes, ...part } });
  const separatorBefore = true;

  const file: Omit<Command, 'menu'>[] = [
    { value: 'new', label: 'New file…', run: () => app.ask({ kind: 'new', folder: '' }) },
    {
      ...{ value: 'save', label: name ? `Save ${name}` : 'Save', keys: ['Mod', 'S'] },
      ...{ disabled: !dirty, separatorBefore },
      run: () => app.save([active!.id]),
    },
    {
      ...{ value: 'save-all', label: 'Save all', keys: ['Mod', 'Alt', 'S'] },
      disabled: !app.unsaved.length,
      run: () => app.save(app.unsaved.map(({ id }) => id)),
    },
    {
      ...{ value: 'revert', label: 'Back to saved version', disabled: !dirty },
      run: () => app.revert(active!.id),
    },
    {
      ...{ value: 'rename', label: 'Rename or move…', ...none, separatorBefore },
      run: () => app.ask({ kind: 'rename', path: active!.path, folder: false }),
    },
    {
      ...{ value: 'delete', label: name ? `Delete ${name}` : 'Delete', ...none },
      variant: 'destructive',
      run: () => app.removeItem(active!.id),
    },
    {
      ...{ value: 'download', label: 'Download project', keywords: 'zip export', separatorBefore },
      run: () => void download(app),
    },
    { value: 'restore', label: 'Restore original project', keywords: 'reset', run: app.restore },
  ];
  const edit: Omit<Command, 'menu'>[] = [
    { value: 'undo', label: 'Undo', keys: ['Mod', 'Z'], ...none, run: () => app.command('undo') },
    {
      ...{ value: 'redo', label: 'Redo', keys: ['Mod', 'Shift', 'Z'], ...none },
      run: () => app.command('redo'),
    },
    {
      ...{ value: 'find', label: 'Find and replace', keys: ['Mod', 'F'], ...none, separatorBefore },
      run: () => app.command('search'),
    },
    {
      ...{ value: 'find-all', label: 'Search all files', keys: ['Mod', 'Shift', 'F'] },
      run: app.searchProject,
    },
    {
      ...{ value: 'comment', label: 'Turn lines into comments', keys: ['Mod', '/'] },
      ...{ ...none, separatorBefore, run: () => app.command('toggleComment') },
    },
    {
      ...{ value: 'suggest', label: 'Show suggestions', keys: ['Ctrl', 'Space'], ...none },
      run: () => app.command('suggest'),
    },
  ];
  const view: Omit<Command, 'menu'>[] = [
    {
      ...{ value: 'palette', label: 'All commands and files…', keys: ['Mod', 'K'] },
      run: openPalette,
    },
    {
      ...{ value: 'files', label: 'Files', checked: sizes.side > 0, separatorBefore },
      run: () => resize({ side: sizes.side ? 0 : 17 }),
    },
    {
      ...{ value: 'problems', label: 'Problems', checked: sizes.lower < 100 },
      run: () => resize({ lower: sizes.lower < 100 ? 100 : 78 }),
    },
    {
      ...{ value: 'result', label: 'Result', checked: sizes.code < 100 },
      run: () => resize({ code: sizes.code < 100 ? 100 : 56 }),
    },
    {
      ...{ value: 'wrap', label: 'Wrap long lines', checked: app.wrap, separatorBefore },
      run: () => change({ wrap: !app.wrap }),
    },
    {
      ...{ value: 'tabs', label: 'Indent by 4 spaces', checked: app.tabSize === 4 },
      run: () => change({ tabSize: app.tabSize === 4 ? 2 : 4 }),
    },
    { value: 'fold', label: 'Fold all', ...none, run: () => app.command('foldAll') },
    { value: 'unfold', label: 'Unfold all', ...none, run: () => app.command('unfoldAll') },
  ];
  const go: Omit<Command, 'menu'>[] = [
    {
      ...{ value: 'next', label: 'Next problem in file', keys: ['F8'], ...none },
      run: () => app.command('nextProblem'),
    },
    {
      ...{ value: 'previous', label: 'Previous problem in file', keys: ['Shift', 'F8'], ...none },
      run: () => app.command('previousProblem'),
    },
  ];
  const run: Omit<Command, 'menu'>[] = [
    { value: 'run', label: 'Run now', keys: ['Mod', 'Enter'], run: runner.run },
    { value: 'stop', label: 'Stop', disabled: !running, run: runner.stop },
    {
      ...{ value: 'auto', label: 'Run after each change', checked: app.auto, separatorBefore },
      run: () => change({ auto: !app.auto }),
    },
    { value: 'full', label: 'Show result at full size', checked: app.full, run: app.toggleFull },
    { value: 'picture', label: 'Save picture', keywords: 'png', run: runner.save },
  ];
  const menus: Record<Menu, Omit<Command, 'menu'>[]> = {
    ...{ File: file, Edit: edit, View: view, Go: go, Run: run },
  };
  return Object.entries(menus).flatMap(([menu, items]) =>
    items.map((item) => ({ ...item, menu: menu as Menu })),
  );
}

const apple = typeof navigator !== 'undefined' && /^(Mac|iP)/.test(navigator.platform);
const appleKeys: Record<string, string> = { Mod: '⌘', Alt: '⌥', Shift: '⇧' };

function shown(keys?: string[]) {
  return keys?.map((key) => (apple ? (appleKeys[key] ?? key) : key === 'Mod' ? 'Ctrl' : key));
}

export function menusFrom(commands: Command[]): MenuBarProps['menus'] {
  return [...new Set(commands.map(({ menu }) => menu))].map((menu) => ({
    value: menu,
    label: menu,
    items: commands
      .filter((command) => command.menu === menu)
      .map(({ value, label, keys, disabled, checked, separatorBefore, variant }) => ({
        ...{ value, label, disabled, checked, separatorBefore, variant },
        shortcut: shown(keys),
      })),
  }));
}

export function paletteFrom(app: Workspace, commands: Command[]): CommandPaletteProps['items'] {
  const files = app.files.map(({ id, path }) => ({
    ...{ value: 'open:' + id, label: path, group: 'Open file' },
  }));
  const actions = commands
    .filter(({ value }) => value !== 'palette')
    .map(({ value, label, keys, disabled, checked, menu, keywords }) => ({
      ...{ value, label, keywords, group: menu, shortcut: shown(keys), disabled },
      description: checked === undefined ? undefined : checked ? 'On' : 'Off',
    }));
  return [...files, ...actions];
}

/** The editor handles its own keys first. These work everywhere in the window. */
export function commandForKey(commands: Command[], event: KeyboardEvent) {
  const mod = apple ? event.metaKey : event.ctrlKey;
  const other = apple ? event.ctrlKey : event.metaKey;
  const key = event.key.length === 1 ? event.key.toUpperCase() : event.key;
  const pressed = (keys: string[]) =>
    keys.at(-1) === (event.altKey && event.code.startsWith('Key') ? event.code.slice(3) : key) &&
    keys.includes('Mod') === mod &&
    keys.includes('Alt') === event.altKey &&
    keys.includes('Shift') === event.shiftKey &&
    !other;
  const own = ['save', 'save-all', 'find-all', 'palette', 'run'];
  return commands.find(({ value, keys }) => own.includes(value) && keys && pressed(keys));
}
