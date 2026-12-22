import { useEffect, useId, useRef, useState } from 'react';
import { Button, Dialog, FormField, TextField } from '@slop2gether/react';
import type { Question, Workspace } from './use-treadle';

function check(app: Workspace, question: Question, path: string) {
  const folder = question.kind === 'rename' && question.folder;
  if (!path) return 'Enter a name.';
  if (!/^[\p{L}\p{N}_. -]+(\/[\p{L}\p{N}_. -]+)*$/u.test(path) || /(^|\/)\.\.?(\/|$)/.test(path))
    return 'Use letters, numbers, spaces, dots and dashes. A slash starts a folder.';
  if (!folder && !/\.(js|json|md)$/.test(path)) return 'End the name with .js, .json or .md.';
  if (question.kind === 'rename' && path === question.path) return;
  const taken = app.files.some((file) =>
    folder ? file.path.startsWith(path + '/') : file.path === path,
  );
  if (taken) return `${path} already exists.`;
}

export function NameDialog({ app, question }: { app: Workspace; question: Question }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const title = useId();
  const rename = question.kind === 'rename';
  const [name, setName] = useState(rename ? question.path : question.folder);
  const [error, setError] = useState<string>();

  useEffect(() => {
    dialog.current!.showModal();
    const field = input.current!;
    field.focus();
    // Keep the folder and the ending, and select only the name between them.
    const end = field.value.lastIndexOf('.');
    field.setSelectionRange(field.value.lastIndexOf('/') + 1, end > 0 ? end : field.value.length);
  }, []);

  function submit() {
    const typed = name.trim();
    const isFile = !rename || !question.folder;
    const path =
      isFile && typed && !/\.\w+$/.test(typed) && !typed.endsWith('/') ? typed + '.js' : typed;
    const problem = check(app, question, path);
    setError(problem);
    if (problem) return input.current!.focus();
    dialog.current!.close();
    if (!rename) app.create(path);
    else if (path !== question.path) app.rename(question.path, path, question.folder);
  }

  return (
    <Dialog ref={dialog} aria-labelledby={title} onClose={app.answered}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <h2 className="s2g-dialog-title" id={title}>
          {rename ? `Rename or move ${question.path}` : 'New file'}
        </h2>
        <FormField
          label="Name"
          hint={
            rename
              ? 'Imports in other files follow the new name.'
              : 'For example drafts/twill.js. Without an ending it becomes a .js file.'
          }
          error={error}
        >
          <TextField
            ref={input}
            value={name}
            autoComplete="off"
            spellCheck={false}
            onChange={({ currentTarget }) => setName(currentTarget.value)}
          />
        </FormField>
        <div className="s2g-dialog-actions">
          <Button onClick={() => dialog.current!.close()}>Cancel</Button>
          <Button type="submit" variant="primary">
            {rename ? 'Rename' : 'Create file'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
