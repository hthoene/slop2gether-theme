import { useRef, useState } from 'react';
import { Button, DocumentTabs, Textarea } from '@slop2gether/react';
import type { Example } from './gallery';

const files: Record<string, string> = {
  'Foley.txt': [
    '04:12  Boots on wet planks.',
    '04:18  A brass key turns twice.',
    '04:21  Hold the door creak under the first line.',
  ].join('\n'),
  'Pier 6.txt':
    'MARA\nWait. Can you hear the bell?\n\nFINN\nThere hasn’t been a buoy out here in years.',
  'Credits.txt':
    'The Last Ferry\nA radio play by Millie Shore\n\nRecorded at the old customs house, East Quay.',
};

function RadioPlay() {
  const tabs = useRef<HTMLDivElement>(null);
  const [saved, setSaved] = useState(files);
  const [drafts, setDrafts] = useState<Record<string, string>>({
    ...files,
    'Foley.txt': files['Foley.txt'] + '\n04:27  Cut to silence.',
  });
  const [order, setOrder] = useState(Object.keys(files));
  const [current, setCurrent] = useState<string | undefined>(order[0]);
  const closed = Object.keys(files).filter((name) => !order.includes(name));
  const items = order.map((name) => {
    const dirty = drafts[name] !== saved[name];
    return {
      value: name,
      label: name,
      dirty,
      panel: (
        <div className="field-demo">
          <Textarea
            aria-label={name}
            rows={6}
            value={drafts[name]}
            onChange={(event) => setDrafts({ ...drafts, [name]: event.currentTarget.value })}
          />
          <div className="row">
            <span role="status">{dirty ? 'Unsaved changes' : 'Saved for this session'}</span>
            <Button
              variant="primary"
              aria-disabled={!dirty}
              onClick={() => setSaved({ ...saved, [name]: drafts[name] })}
            >
              Save
            </Button>
          </div>
        </div>
      ),
    };
  });

  return (
    <div className="field-demo">
      <DocumentTabs
        ref={tabs}
        label="The Last Ferry"
        items={items}
        value={current}
        onValueChange={setCurrent}
        onReorder={setOrder}
        onClose={(name, next) => {
          setOrder(order.filter((entry) => entry !== name));
          setDrafts({ ...drafts, [name]: saved[name] });
          setCurrent(next);
        }}
        empty="All scripts closed."
      />
      {closed.length > 0 && (
        <div className="row">
          {closed.map((name) => (
            <Button
              key={name}
              onClick={() => {
                setOrder([...order, name]);
                setCurrent(name);
                requestAnimationFrame(() => {
                  tabs.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus();
                });
              }}
            >
              Reopen {name}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}

export default {
  group: 'Navigation',
  render: RadioPlay,
  icon: 'M3 19V5h18v14H3z M3 10h18M10 5v5M16 5v5',
  fullWidth: true,
} satisfies Example;
