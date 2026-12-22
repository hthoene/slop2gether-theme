import { useId, useLayoutEffect, useRef, useState } from 'react';
import {
  Button,
  Dialog,
  Notice,
  TextField,
  Toast,
  defaultDrawingTools,
  type DrawingToolset,
  type ToastProps,
} from '@slop2gether/react';
import type { Page } from './burl-book';
import { DrawingDesk } from './burl-desk';
import { download, pageFile } from './burl-export';
import { NewPageDialog } from './burl-new-page';
import { Pages, type PageAction } from './burl-pages';
import type { Failure } from './burl-storage';
import { burlStyles } from './burl-styles';
import { useBurlBook } from './use-burl-book';

type Message = { message: string; action?: ToastProps['action']; onLeave?: () => void };
export type Notify = (message: Message) => void;

/** Shows the latest message. `onLeave` runs once its action can no longer be chosen. */
function useMessage() {
  const [state, setState] = useState<Message & { open: boolean; key: number }>({
    message: '',
    open: false,
    key: 0,
  });
  const leaving = useRef<() => void>(undefined);
  function settle() {
    leaving.current?.();
    leaving.current = undefined;
  }
  const notify: Notify = (message) => {
    settle();
    leaving.current = message.onLeave;
    const action = message.action && {
      ...message.action,
      onClick: () => {
        leaving.current = undefined;
        message.action!.onClick();
      },
    };
    setState(({ key }) => ({ ...message, action, open: true, key: key + 1 }));
  };
  const dismiss = () => {
    settle();
    setState((current) => ({ ...current, open: false }));
  };
  return { state, notify, dismiss };
}

function StorageProblem({ failure, retry }: { failure: Failure; retry: () => void }) {
  return (
    <Notice variant="warning" label="Not saved">
      <p>
        {failure === 'full'
          ? 'This device is full. Your latest changes are not saved and are lost when you close ' +
            'this page. Delete a page or free some space.'
          : 'This browser does not keep data here. Save your pages as files before you close it.'}
      </p>
      <Button onClick={retry}>Try again</Button>
    </Notice>
  );
}

function RenameDialog({
  page,
  close,
  rename,
}: {
  page?: Page;
  close: () => void;
  rename: (name: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  useLayoutEffect(() => {
    if (!page) return;
    dialog.current?.showModal();
    dialog.current?.querySelector('input')?.select();
  }, [page]);
  return (
    <Dialog ref={dialog} placement="bottom" aria-labelledby={title} onClose={close}>
      <form
        key={page?.id}
        className="s2g-dialog-form"
        onSubmit={(event) => {
          event.preventDefault();
          const name = dialog.current!.querySelector('input')!.value.trim();
          if (name) rename(name);
          dialog.current?.close();
        }}
      >
        <h2 className="s2g-dialog-title" id={title}>
          Rename page
        </h2>
        <label className="s2g-dialog-field">
          Name
          <TextField required maxLength={60} defaultValue={page?.name} />
        </label>
        <div className="s2g-dialog-actions">
          <Button onClick={() => dialog.current?.requestClose()}>Cancel</Button>
          <Button type="submit" variant="primary">
            Rename
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

/** Pencil gets lost on most photos. White ink stays visible until someone picks their own tools. */
const photoTools: DrawingToolset = {
  ...defaultDrawingTools,
  active: 'ink',
  settings: {
    ...defaultDrawingTools.settings,
    ink: { ...defaultDrawingTools.settings.ink, color: '#ffffff' },
  },
};

export function MobileSketchbook() {
  const root = useRef<HTMLDivElement>(null);
  const creating = useRef<HTMLDialogElement>(null);
  const { book, failure, actions } = useBurlBook();
  const { state, notify, dismiss } = useMessage();
  const [openId, setOpenId] = useState<string>();
  const [renaming, setRenaming] = useState<Page>();
  const [tools, setTools] = useState<DrawingToolset>(defaultDrawingTools);
  const returnTo = useRef<string>(undefined);
  const place = useRef(0);
  const pages = book?.pages ?? [];
  const page = pages.find(({ id }) => id === openId);
  const shown = page?.id;

  useLayoutEffect(() => {
    const id = returnTo.current;
    if (shown || !id) return;
    returnTo.current = undefined;
    root.current?.querySelector('.burl-table')?.scrollTo(0, place.current);
    root.current?.querySelector<HTMLElement>(`[data-page="${id}"]`)?.focus();
  }, [shown, pages.length]);

  function open(id: string) {
    place.current = root.current?.querySelector('.burl-table')?.scrollTop ?? 0;
    setOpenId(id);
  }

  function back() {
    returnTo.current = openId;
    setOpenId(undefined);
    void actions.flush();
  }

  async function save(target: Page, action: 'png' | 'svg' | 'share') {
    try {
      const file = await pageFile(target, action === 'svg' ? 'svg' : 'png');
      if (action === 'share') await navigator.share({ files: [file], title: target.name });
      else download(file);
    } catch (error) {
      // Closing the share sheet is a decision, not a fault.
      if (error instanceof DOMException && error.name === 'AbortError') return;
      const reason = error instanceof Error ? error.message : '';
      notify({ message: `“${target.name}” could not be saved as a file. ${reason}` });
    }
  }

  function act(action: PageAction, target: Page) {
    const index = pages.findIndex(({ id }) => id === target.id);
    if (action === 'rename') return setRenaming(target);
    if (action === 'copy') {
      const id = `page-${Date.now().toString(36)}`;
      actions.insert({ ...target, id, name: `${target.name} (copy)` }, index + 1);
      return notify({
        message: `“${target.name}” is duplicated.`,
        action: { label: 'Open copy', onClick: () => open(id) },
      });
    }
    if (action !== 'delete') return void save(target, action);
    returnTo.current = pages[index + 1]?.id ?? pages[index - 1]?.id;
    setOpenId(undefined);
    actions.remove(target.id);
    notify({
      message: `“${target.name}” is deleted.`,
      action: { label: 'Undo', onClick: () => actions.insert(target, index) },
      onLeave: () => void actions.forget(target),
    });
  }

  return (
    <div className="burl" ref={root}>
      <style>{burlStyles}</style>
      <div role="status" className="burl-problem">
        {failure && <StorageProblem failure={failure} retry={() => void actions.flush()} />}
      </div>
      {book && page && (
        <DrawingDesk
          key={page.id}
          page={page}
          desk={book.desk}
          setDesk={actions.setDesk}
          update={(next) => actions.update(page.id, next)}
          {...{ act, back, notify, tools, setTools }}
        />
      )}
      {book && !page && (
        <Pages
          pages={pages}
          open={open}
          act={act}
          add={() => creating.current?.showModal()}
          arrange={actions.arrange}
        />
      )}
      <Toast
        className="burl-toast"
        open={state.open}
        messageKey={state.key}
        action={state.action}
        onDismiss={dismiss}
      >
        {state.message}
      </Toast>
      <NewPageDialog
        dialog={creating}
        count={pages.length}
        create={(next) => {
          actions.insert(next, pages.length);
          if (next.photo && tools === defaultDrawingTools) setTools(photoTools);
          setOpenId(next.id);
        }}
      />
      <RenameDialog
        page={renaming}
        close={() => setRenaming(undefined)}
        rename={(name) => renaming && actions.update(renaming.id, { name })}
      />
    </div>
  );
}
