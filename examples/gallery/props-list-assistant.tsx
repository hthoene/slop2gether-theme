import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, SegmentedControl } from '@slop2gether/react';
import { PropsList } from './salt-list';
import { Papers, type Passage } from './salt-papers';
import { openChanges } from './salt-state';
import { saltStyles } from './salt-styles';
import { Conversation } from './salt-talk';
import { useSaltDesk } from './use-salt-desk';

type View = 'list' | 'papers' | 'talk';

/** Room for the list and the conversation side by side. */
const wideFrom = 960;

function useWide() {
  const stage = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWide(entry.contentRect.width >= wideFrom));
    observer.observe(stage.current!);
    return () => observer.disconnect();
  }, []);
  return { stage, wide };
}

function useViews(wide: boolean) {
  const [view, setView] = useState<View>('list');
  const [passage, setPassage] = useState<Passage>();
  const material = wide && view === 'talk' ? 'list' : view;
  const openSource = useCallback((id: string) => {
    setView('papers');
    setPassage((last) => ({ id, request: (last?.request ?? 0) + 1 }));
  }, []);
  const [target, setTarget] = useState<{ id: string }>();
  const showChange = useCallback((id: string) => {
    setView('talk');
    setTarget({ id });
  }, []);
  return { material, passage, target, setView, openSource, showChange };
}

export function PropsListAssistant() {
  const { stage, wide } = useWide();
  const { desk, working, change, reset } = useSaltDesk();
  const { material, passage, target, setView, openSource, showChange } = useViews(wide);
  const open = openChanges(desk).length;

  useEffect(() => {
    if (!target) return;
    const row = stage.current!.querySelector<HTMLElement>(`[data-change="${target.id}"]`);
    const log = row?.closest<HTMLElement>('[role="log"]');
    if (!row || !log) return;
    row.focus({ preventScroll: true });
    log.scrollTop += row.getBoundingClientRect().top - log.getBoundingClientRect().top - 16;
  }, [target, stage]);

  return (
    <div ref={stage} className="salt-stage">
      <style>{saltStyles}</style>
      <div className="salt-note">
        <span>Scripted example. No AI service is connected and nothing is sent.</span>
        <Button onClick={reset}>Start over</Button>
      </div>
      <div className="salt-app">
        <div className="salt-top">
          <div>
            <h3>The Salt Clock</h3>
            <p>Props for the run tonight at 19:30, Quayhouse</p>
          </div>
          <SegmentedControl
            label="View"
            value={material}
            onValueChange={(next) => setView(next as View)}
            items={[
              { value: 'list', label: wide ? 'Props list' : 'List' },
              { value: 'papers', label: 'Papers' },
              ...(wide
                ? []
                : [{ value: 'talk', label: open ? `Assistant (${open})` : 'Assistant' }]),
            ]}
          />
        </div>
        <div className="salt-body">
          <div
            className="salt-pane"
            role="region"
            aria-label="Props list"
            tabIndex={0}
            hidden={material !== 'list'}
          >
            <PropsList
              desk={desk}
              change={change}
              onOpenSource={openSource}
              onShowChange={showChange}
            />
          </div>
          <div
            className="salt-pane"
            role="region"
            aria-label="Papers"
            tabIndex={0}
            hidden={material !== 'papers'}
          >
            <Papers desk={desk} passage={passage} />
          </div>
          <div className="salt-talk" hidden={!wide && material !== 'talk'}>
            <Conversation desk={desk} working={working} change={change} onOpenSource={openSource} />
          </div>
        </div>
      </div>
    </div>
  );
}
