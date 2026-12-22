import { Button, Disclosure, SegmentedControl, Switch } from '@slop2gether/react';
import { titleOf } from './wall-book';
import type { WallStore } from './wall-store';

type Props = { store: WallStore; restart: () => void; wide: boolean };

function Situations({ store, restart }: Omit<Props, 'wide'>) {
  const { demo, world } = store;
  const { target } = demo;
  const actions = { 'aria-disabled': !target, 'aria-describedby': 'wall-demo-target' };
  return (
    <>
      <div>
        <label>
          <Switch
            checked={world.demo.fail === 'any'}
            onChange={({ target: input }) => demo.setFail(input.checked)}
          />
          Next transfer fails
        </label>
        <label>
          <Switch
            checked={world.demo.limit !== undefined}
            onChange={({ target: input }) => demo.setFull(input.checked)}
          />
          Phone storage is full
        </label>
      </div>
      <div>
        <p id="wall-demo-target">
          {target
            ? `Your colleagues can also change ${titleOf(target)}:`
            : 'Edit a sent gap without a signal, then let a colleague change it too:'}
        </p>
        <div className="wall-demo-actions">
          <Button {...actions} onClick={() => demo.colleague('edit')}>
            Marn edits it
          </Button>
          <Button {...actions} onClick={() => demo.colleague('delete')}>
            Tove deletes it
          </Button>
          <Button onClick={restart}>Start the day again</Button>
        </div>
      </div>
    </>
  );
}

/** Stands in for the weather, the network and two colleagues. An app has none of this. */
export function DemoControls({ store, restart, wide }: Props) {
  const { demo, world } = store;
  const situations = <Situations store={store} restart={restart} />;
  return (
    <section className="wall-demo" aria-label="Demo controls" data-wide={wide || undefined}>
      <div>
        <strong>Demo controls</strong>
        <p>These set the scene. They are not part of the app below.</p>
      </div>
      <div>
        <SegmentedControl
          label="Signal"
          items={[
            { value: 'off', label: 'No signal' },
            { value: 'on', label: 'Signal' },
          ]}
          value={world.demo.online ? 'on' : 'off'}
          onValueChange={(value) => demo.setOnline(value === 'on')}
        />
        <p>Switch back while a change is being sent to cut it off.</p>
      </div>
      {wide ? (
        situations
      ) : (
        <Disclosure summary="More situations">
          <div className="wall-demo-more">{situations}</div>
        </Disclosure>
      )}
    </section>
  );
}
