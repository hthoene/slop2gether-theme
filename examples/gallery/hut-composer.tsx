import { useId, useRef, useState, type KeyboardEvent } from 'react';
import {
  Button,
  IconButton,
  RecipientField,
  recipientIssue,
  RichTextEditor,
  TextField,
  UploadList,
} from '@slop2gether/react';
import type { Draft } from './hut-drafts';
import type { Attachment } from './hut-files';
import { nextId } from './hut-drafts';
import { Icon, paths } from './hut-icons';
import { contacts, type Thread } from './hut-mail';
import { missesFile } from './hut-mailbox';
import type { MailWindow } from './hut-window';

type ComposerProps = { app: MailWindow; draft: Draft; thread?: Thread };

const fromFiles = (files: Iterable<File>): Attachment[] =>
  Array.from(files, (file) => ({ id: nextId('file'), name: file.name, file }));

/** Name the first thing that keeps the message from leaving. */
function problem({ to, toQuery, cc, ccQuery }: Draft) {
  const invalid = (query: string, list: string[]) =>
    query.trim() && recipientIssue(query, list) === 'invalid';
  if (!to.length && !toQuery.trim()) return { field: 'to', text: 'Add a recipient first.' };
  if (invalid(toQuery, to)) return { field: 'to', text: 'Complete the address in To.' };
  if (invalid(ccQuery, cc)) return { field: 'cc', text: 'Complete the address in Cc.' };
}

function Addresses({ draft, edit }: { draft: Draft; edit: (values: Partial<Draft>) => void }) {
  const id = useId();
  const cc = useRef<HTMLInputElement>(null);
  return (
    <>
      <div className="hut-field" data-field="to">
        <label htmlFor={id + 'to'}>To</label>
        <RecipientField
          id={id + 'to'}
          contacts={contacts}
          value={draft.to}
          onValueChange={(to) => edit({ to })}
          query={draft.toQuery}
          onQueryChange={(toQuery) => edit({ toQuery })}
        />
        {!draft.ccOpen && (
          <Button
            aria-label="Add Cc"
            onClick={() => {
              edit({ ccOpen: true });
              requestAnimationFrame(() => cc.current?.focus());
            }}
          >
            Cc
          </Button>
        )}
      </div>
      {draft.ccOpen && (
        <div className="hut-field" data-field="cc">
          <label htmlFor={id + 'cc'}>Cc</label>
          <RecipientField
            ref={cc}
            id={id + 'cc'}
            contacts={contacts}
            value={draft.cc}
            onValueChange={(next) => edit({ cc: next })}
            query={draft.ccQuery}
            onQueryChange={(ccQuery) => edit({ ccQuery })}
          />
        </div>
      )}
      {draft.mode === 'new' && (
        <div className="hut-field">
          <label htmlFor={id + 'subject'}>Subject</label>
          <TextField
            id={id + 'subject'}
            value={draft.subject}
            onChange={({ currentTarget }) => edit({ subject: currentTarget.value })}
          />
        </div>
      )}
    </>
  );
}

export function Composer({ app, draft, thread }: ComposerProps) {
  const root = useRef<HTMLElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const [tried, setTried] = useState(false);
  const [over, setOver] = useState(false);
  const edit = (values: Partial<Draft>) => app.box.edit(draft.id, values);
  const attach = (files: Iterable<File>) => edit({ files: [...draft.files, ...fromFiles(files)] });
  const missing = problem(draft);
  const title = { new: 'New message', reply: 'Reply', forward: 'Forward' }[draft.mode];

  function send() {
    setTried(true);
    if (!missing) return app.send(draft);
    root.current!.querySelector<HTMLElement>(`[data-field="${missing.field}"] input`)?.focus();
  }

  function handleKey(event: KeyboardEvent) {
    // The editor claims Enter and Escape for itself. Menus and suggestions close first.
    const writing = (event.target as Element).matches('[role="textbox"]');
    if ((event.defaultPrevented && !writing) || event.nativeEvent.isComposing) return;
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) send();
    else if (event.key === 'Escape') app.closeDraft(draft);
    else return;
    event.preventDefault();
    event.stopPropagation();
  }

  return (
    <section
      ref={root}
      className="hut-composer"
      data-draft={draft.id}
      data-over={over || undefined}
      aria-label={thread ? `${title}: ${thread.subject}` : title}
      onKeyDown={handleKey}
      onPaste={({ clipboardData }) => {
        if (clipboardData.files.length) attach(clipboardData.files);
      }}
      onDragOver={(event) => {
        if (!event.dataTransfer.types.includes('Files')) return;
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        setOver(false);
        if (!event.dataTransfer.files.length) return;
        event.preventDefault();
        attach(event.dataTransfer.files);
      }}
    >
      <header>
        <h4>{title}</h4>
        <IconButton
          label="Close and keep draft"
          title="Close and keep draft (Esc)"
          onClick={() => app.closeDraft(draft)}
        >
          <Icon path={paths.close} />
        </IconButton>
      </header>
      <Addresses draft={draft} edit={edit} />
      <RichTextEditor label="Message" value={draft.html} onValueChange={(html) => edit({ html })} />
      {draft.files.length > 0 && (
        <UploadList
          aria-label="Attachments"
          items={draft.files.map(({ id, name, file }) => ({
            id,
            name,
            size: file?.size,
            status: 'completed',
          }))}
          labels={{ completed: 'Attached' }}
          onCancel={() => {}}
          onRetry={() => {}}
          onRemove={(id) => edit({ files: draft.files.filter((file) => file.id !== id) })}
        />
      )}
      <footer>
        <Button variant="primary" title="Ctrl+Enter or ⌘+Enter" onClick={send}>
          Send
        </Button>
        <Button onClick={() => picker.current!.click()}>
          <Icon path={paths.clip} />
          Attach files
        </Button>
        <input
          ref={picker}
          type="file"
          multiple
          hidden
          onChange={({ currentTarget }) => {
            attach(currentTarget.files!);
            currentTarget.value = '';
          }}
        />
        <Button className="hut-discard" onClick={() => app.discard(draft)}>
          Discard
        </Button>
        <p role="status">
          {(tried && missing?.text) ||
            (missesFile(draft) && 'The text mentions an attachment. None is added yet.')}
        </p>
      </footer>
    </section>
  );
}
