import { useCallback, useMemo } from 'react';
import {
  CodeEditor,
  DocumentTabs,
  Notice,
  type CodeCompletionRequest,
  type CodeEditorActions,
  type CodeEditorProps,
} from '@slop2gether/react';
import { fileName } from './treadle-check';
import type { ProjectFile } from './treadle-project';
import type { Workspace } from './use-treadle';

const languages: Record<string, CodeEditorProps['language']> = {
  js: 'javascript',
  json: 'json',
  md: 'markdown',
};

function yarnsIn(files: readonly ProjectFile[]) {
  try {
    const yarns = JSON.parse(files.find(({ path }) => path === 'yarns.json')!.text);
    return Object.entries(yarns as Record<string, { colour: string }>);
  } catch {
    return [];
  }
}

/** Suggest what only this project knows: its files, its yarns and what other files export. */
function suggest(app: Workspace, file: ProjectFile, { before }: CodeCompletionRequest) {
  if (!file.path.endsWith('.js')) return [];
  const address = /(?:from|import)\s*'([^']*)$/.exec(before);
  if (address) {
    const items = app.files
      .filter(({ id, path }) => id !== file.id && /\.js(on)?$/.test(path))
      .map(({ path }) => {
        const depth = file.path.split('/').length - 1;
        return { label: (depth ? '../'.repeat(depth) : './') + path };
      });
    return { items, replace: address[1] };
  }
  if (/\['\w*$/.test(before)) {
    return yarnsIn(app.files).map(([label, { colour }]) => ({ label, detail: colour }));
  }
  const names = /import\s*\{[^}]*$/.test(before);
  if (!names) return [];
  return app.files.flatMap(({ id, path }) =>
    [...app.exports.get(id)!]
      .filter((name) => id !== file.id && name !== 'default')
      .map((label) => ({ label, detail: fileName(path) })),
  );
}

function Editor({ app, file }: { app: Workspace; file: ProjectFile }) {
  const { id, path } = file;
  const { register } = app;
  // Keep the same callback, so that the editor registers once and not after each render.
  const actions = useCallback((editor: CodeEditorActions | null) => register(id, editor), [id]);
  const problems = useMemo(
    () => app.problems.filter((problem) => problem.file === id),
    [app.problems, id],
  );
  return (
    <CodeEditor
      variant="page"
      label={path}
      language={languages[path.slice(path.lastIndexOf('.') + 1)]}
      value={file.text}
      onValueChange={(text) => app.write(id, text)}
      problems={problems}
      completions={(request) => suggest(app, file, request)}
      onSelectionChange={(caret) => app.moved(id, caret)}
      wrap={app.wrap || path.endsWith('.md')}
      tabSize={app.tabSize}
      actions={actions}
    />
  );
}

export function CodePane({ app }: { app: Workspace }) {
  const tabs = app.tabs.map((id) => app.find(id)!);
  const names = tabs.map(({ path }) => fileName(path));
  return (
    <DocumentTabs
      className="treadle-tabs"
      label="Open files"
      value={app.active}
      onValueChange={app.show}
      onReorder={(order) => app.change({ tabs: order })}
      onClose={app.close}
      empty={<p className="treadle-empty">Choose a file on the left to edit it.</p>}
      items={tabs.map((file, index) => ({
        value: file.id,
        // Two files with the same name need their folder to tell them apart.
        label:
          names.indexOf(names[index]) === names.lastIndexOf(names[index])
            ? names[index]
            : file.path,
        dirty: file.text !== file.saved,
        panel: <Editor app={app} file={file} />,
      }))}
    />
  );
}

export function ProblemsPane({ app }: { app: Workspace }) {
  const { problems } = app;
  const errors = problems.filter(({ severity }) => severity === 'error').length;
  return (
    <div className="treadle-problems">
      <h3>
        Problems <span>{problems.length || 'none'}</span>
      </h3>
      <span role="status" className="treadle-hidden">
        {errors ? `${errors} ${errors === 1 ? 'error' : 'errors'}` : 'No errors'}
      </span>
      {app.missing && (
        <Notice variant="warning" label="No picture">
          The picture starts in towel.js, and that file is gone. Undo the deletion or restore the
          original project in the File menu.
        </Notice>
      )}
      <ul>
        {problems.map(({ file, severity, line, column, endColumn, message }) => (
          <li key={[file, line, column, message].join()}>
            <button
              type="button"
              data-severity={severity}
              onClick={() => app.reveal(file, { line, column, endColumn })}
            >
              <svg
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                role="img"
              >
                <title>{severity === 'error' ? 'Error' : 'Warning'}</title>
                {severity === 'error' ? (
                  <path d="M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM5.5 5.5l5 5m0-5-5 5" />
                ) : (
                  <path d="M8 2 1.5 13.5h13ZM8 6.5V10m0 1.75v.1" strokeLinejoin="round" />
                )}
              </svg>
              <span>{message}</span>
              <span>
                {app.find(file)?.path}, line {line}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
