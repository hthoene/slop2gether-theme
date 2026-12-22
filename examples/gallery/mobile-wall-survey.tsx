import { useLayoutEffect, useRef, useState } from 'react';
import {
  Button,
  MobileAppBar,
  MobileNavigationStack,
  SyncSummary,
  Toast,
  type MobileStackScreen,
} from '@slop2gether/react';
import { titleOf, type Entry, type Gap } from './wall-book';
import { ChangesScreen } from './wall-changes';
import { ConflictScreen } from './wall-conflict';
import { DemoControls } from './wall-demo';
import { draftOf, GapForm } from './wall-form';
import { GapScreen } from './wall-gap';
import { draftTitle, GapList } from './wall-gaps';
import type { Draft } from './wall-storage';
import { useWallSurvey, type Message, type WallStore } from './wall-store';
import { wallStyles } from './wall-styles';

type View = { screen: 'changes' } | { screen: 'gap' | 'edit' | 'conflict'; id: string };
const changes: View = { screen: 'changes' };

function useWide() {
  const container = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(false);
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWide(entry.contentRect.width >= 832));
    observer.observe(container.current!);
    return () => observer.disconnect();
  }, []);
  return { container, wide };
}

/** The pane replaces its content, so focus moves there when its element is gone. */
function usePaneFocus(id: string) {
  const pane = useRef<HTMLDivElement>(null);
  const previous = useRef(id);
  useLayoutEffect(() => {
    if (previous.current === id) return;
    previous.current = id;
    if (document.activeElement === document.body) pane.current?.focus({ preventScroll: true });
  }, [id]);
  return pane;
}

type Notify = (message: Message) => void;

/** Shows the latest message only. An outdated one should not hide a fresh Undo. */
function useMessage() {
  const [state, setState] = useState<Message & { open: boolean; key: number }>({
    message: '',
    open: false,
    key: 0,
  });
  const notify: Notify = (message) =>
    setState(({ key }) => ({ ...message, open: true, key: key + 1 }));
  const dismiss = () => setState((current) => ({ ...current, open: false }));
  /** Moving on answers a plain message. One with an Undo stays until it is closed. */
  const clearNews = () =>
    setState((current) => (current.action ? current : { ...current, open: false }));
  return { state, notify, dismiss, clearNews };
}
type Messages = ReturnType<typeof useMessage>;

/** Turns the open views into screens and skips those whose gap no longer exists. */
function useScreens(store: WallStore, messages: Messages, wide: boolean) {
  const { notify, clearNews } = messages;
  const [views, setViews] = useState<readonly View[]>([]);
  const find = (id: string) => store.world.book.entries.find((entry) => entry.id === id);
  const back = () => setViews(shown.slice(0, -1).map(({ view }) => view));
  function push(view: View) {
    clearNews();
    setViews((current) => [...current, view]);
  }
  function open(view: View) {
    clearNews();
    setViews([view]);
  }

  function openGap(id: string) {
    open({ screen: find(id)?.conflict ? 'conflict' : 'gap', id });
  }

  function editScreen(id: string, entry?: Entry) {
    const draft = store.drafts[id] ?? draftOf(entry);
    function save(gap: Gap) {
      const target = id === 'new' ? `gap-${Date.now().toString(36)}` : id;
      if (!store.save(target, gap, draft)) return false;
      store.setDraft(id, undefined);
      setViews([{ screen: 'gap', id: target }]);
      return true;
    }
    function discard() {
      const previous: Draft | undefined = store.drafts[id];
      store.setDraft(id, undefined);
      back();
      if (!previous) return;
      notify({
        message: `Your entry for ${draftTitle(previous)} is discarded.`,
        action: { label: 'Undo', onClick: () => store.setDraft(id, previous) },
      });
    }
    return (
      <GapForm
        store={store}
        draft={draft}
        change={(next) => store.setDraft(id, next)}
        save={save}
        discard={discard}
      />
    );
  }

  function screenOf(view: View): MobileStackScreen | undefined {
    if (view.screen === 'changes') {
      const decideOn = (id: string) => push({ screen: 'conflict', id });
      return {
        id: 'changes',
        heading: 'Changes',
        children: (
          <>
            {!wide && <Summary store={store} />}
            <ChangesScreen store={store} decideOn={decideOn} />
          </>
        ),
      };
    }
    const { screen, id } = view;
    const entry = find(id);
    const key = `${screen}-${id}`;
    if (screen === 'edit') {
      const heading = entry ? `Edit ${titleOf(entry)}` : 'New gap';
      return { id: key, heading, children: editScreen(id, entry) };
    }
    if (entry?.conflict) {
      const children = <ConflictScreen store={store} entry={entry} leave={back} />;
      return { id: `conflict-${id}`, heading: titleOf(entry), children };
    }
    if (screen === 'conflict' || !entry?.gap) return;
    const shown = entry as Entry & { gap: Gap };
    const edit = () => push({ screen: 'edit', id });
    const children = <GapScreen store={store} entry={shown} edit={edit} leave={back} />;
    return { id: key, heading: titleOf(entry), children };
  }

  const shown = views.flatMap((view) => {
    const screen = screenOf(view);
    return screen ? [{ view, screen }] : [];
  });
  const top = shown.at(-1)?.view;
  return {
    path: shown.map(({ screen }) => screen),
    current: top && 'id' in top ? top.id : undefined,
    fallback: screenOf(changes)!,
    back,
    openGap,
    openEdit: (id: string) => open({ screen: 'edit', id }),
    openChanges: () => open(changes),
    reset: () => setViews([]),
  };
}

function Summary({ store, openChanges }: { store: WallStore; openChanges?: () => void }) {
  const { entries, decisions } = store.world.book;
  const conflicts = entries.filter(({ conflict }) => conflict).length;
  const failed = entries.filter(({ error }) => error).length;
  const waiting = entries.filter(({ change }) => change).length;
  const local = waiting - failed - conflicts;
  return (
    <SyncSummary
      online={store.world.demo.online}
      sending={store.progress}
      local={local}
      failed={failed}
      conflicts={conflicts}
      detail={`Checked at ${store.lastSync}`}
      labels={{ local: (count) => `${count} on this phone` }}
      action={
        openChanges && (waiting > 0 || decisions.length > 0) ? (
          <Button onClick={openChanges}>Changes</Button>
        ) : undefined
      }
    />
  );
}

export function MobileWallSurvey() {
  const { container, wide } = useWide();
  const messages = useMessage();
  const { state, notify, dismiss } = messages;
  const store = useWallSurvey(notify);
  const screens = useScreens(store, messages, wide);
  const { path, back, current } = screens;

  const add = (
    <button type="button" onClick={() => screens.openEdit('new')}>
      Add gap
    </button>
  );
  const root = (
    <div className="wall-root">
      <Summary store={store} openChanges={wide && !path.length ? undefined : screens.openChanges} />
      <GapList store={store} current={current} open={screens.openGap} edit={screens.openEdit} />
    </div>
  );
  const detail = path.at(-1) ?? screens.fallback;
  const parent = path.at(-2) ?? screens.fallback;
  const pane = usePaneFocus(detail.id);

  return (
    <div className="wall-stage">
      <style>{wallStyles}</style>
      <DemoControls
        store={store}
        wide={wide}
        restart={() => {
          store.demo.restart();
          screens.reset();
          dismiss();
        }}
      />
      <div className="wall-app" ref={container} data-wide={wide || undefined}>
        {wide ? (
          <div className="wall-panes">
            <div>
              <MobileAppBar heading="Arrowgill walls" headingAs="h3" actions={add} />
              <div tabIndex={0} role="group" aria-label="Gaps by wall">
                {root}
              </div>
            </div>
            <div>
              <MobileAppBar
                heading={detail.heading}
                headingAs="h3"
                back={
                  path.length ? { label: `Back to ${parent.heading}`, onClick: back } : undefined
                }
              />
              <div key={detail.id} ref={pane} tabIndex={0} role="group" aria-label={detail.heading}>
                {detail.children}
              </div>
            </div>
          </div>
        ) : (
          <MobileNavigationStack
            headingAs="h3"
            root={{ id: 'walls', heading: 'Arrowgill walls', actions: add, children: root }}
            path={path}
            onBack={back}
          />
        )}
        <Toast
          className="wall-toast"
          open={state.open}
          messageKey={state.key}
          action={state.action}
          onDismiss={dismiss}
        >
          {state.message}
        </Toast>
      </div>
    </div>
  );
}
