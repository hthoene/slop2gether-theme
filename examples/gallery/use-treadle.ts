import { useMemo, useRef, useState } from 'react';
import type { CodeEditorActions, CodeRange, CodeSelection } from '@slop2gether/react';
import { checkProject, fileName } from './treadle-check';
import { entryId } from './treadle-project';
import { useTreadleProject } from './use-treadle-project';
import { useTreadleRun } from './use-treadle-run';

export type Area = 'files' | 'code' | 'problems' | 'result';
export type Question =
  { kind: 'new'; folder: string } | { kind: 'rename'; path: string; folder: boolean };

export function useTreadle() {
  const project = useTreadleProject();
  const { files, active, tabs } = project;
  const [area, setArea] = useState<Area>('code');
  const [query, setQuery] = useState('');
  const [question, setQuestion] = useState<Question>();
  const [carets, setCarets] = useState<Record<string, CodeSelection>>({});
  const [full, setFull] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const editors = useRef(new Map<string, CodeEditorActions>());
  const pending = useRef<{ id: string; act: (editor: CodeEditorActions) => void }>(undefined);
  const checked = useMemo(() => checkProject(files, entryId), [files]);
  const runner = useTreadleRun(checked.program, entryId, project.auto);
  const find = (id: string) => files.find((file) => file.id === id);
  const missing = !find(entryId);
  const problems = runner.problem ? [...checked.problems, runner.problem] : checked.problems;

  /** Act on an editor now, or as soon as its file is open. */
  function withEditor(id: string, act: (editor: CodeEditorActions) => void) {
    setArea('code');
    project.open(id);
    const editor = editors.current.get(id);
    // Let a hidden area or tab appear first. A hidden editor cannot take the focus.
    if (editor) setTimeout(() => act(editor));
    else pending.current = { id, act };
  }

  return {
    ...project,
    ...{ area, setArea, query, setQuery, question, carets, full, root },
    ...{ find, missing, problems, runner, exports: checked.exports },
    unsaved: files.filter(({ text, saved }) => text !== saved),
    ask: setQuestion,
    answered: () => setQuestion(undefined),
    toggleFull() {
      runner.showFull(!full);
      setFull(!full);
    },
    register(id: string, editor: CodeEditorActions | null) {
      if (!editor) return void editors.current.delete(id);
      editors.current.set(id, editor);
      if (pending.current?.id !== id) return;
      const { act } = pending.current;
      pending.current = undefined;
      setTimeout(() => act(editor));
    },
    moved: (id: string, caret: CodeSelection) => setCarets((all) => ({ ...all, [id]: caret })),
    edit: (id: string) => withEditor(id, (editor) => editor.run('focus')),
    show(id: string) {
      setArea('code');
      project.open(id);
    },
    reveal: (id: string, range: CodeRange) => withEditor(id, (editor) => editor.select(range)),
    command(name: Parameters<CodeEditorActions['run']>[0]) {
      if (active && tabs.includes(active)) withEditor(active, (editor) => editor.run(name));
    },
    removeItem(id: string) {
      const folder = id.endsWith('/');
      const ids = folder ? files.filter(({ path }) => path.startsWith(id)) : [find(id)!];
      const name = folder ? `The folder ${id.slice(0, -1)}` : fileName(ids[0].path);
      project.remove(
        ids.map((file) => file.id),
        name,
      );
    },
    searchProject() {
      setArea('files');
      if (!project.sizes.side) project.change({ sizes: { ...project.sizes, side: 17 } });
      setTimeout(() => {
        const input = root.current!.querySelector<HTMLInputElement>('.treadle-find input')!;
        input.focus();
        input.select();
      });
    },
  };
}

export type Workspace = ReturnType<typeof useTreadle>;
