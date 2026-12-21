import { useState } from 'react';
import { Button, ColorField, Switch } from '@slop2gether/react';
import type { Example } from './gallery';

const palette = [
  { label: 'Bordeaux', value: '#8E3044' },
  { label: 'Teal', value: '#12665F' },
  { label: 'Ink', value: '#344F89' },
  { label: 'Graphite', value: '#303030' },
];

function ColorFieldDemo() {
  const [color, setColor] = useState(palette[0].value);
  const [locked, setLocked] = useState(false);
  const [saved, setSaved] = useState('');

  return (
    <form
      className="field-demo"
      onSubmit={(event) => {
        event.preventDefault();
        setSaved(String(new FormData(event.currentTarget).get('color')));
      }}
    >
      <ColorField
        label="Calendar color"
        name="color"
        aria-disabled={locked}
        hint={
          locked
            ? 'Color locked. You can still copy the hex code or save the color.'
            : 'Try #abc and press Enter to save #aabbcc, or enter all six digits.'
        }
        palette={palette}
        value={color}
        onValueChange={setColor}
      />
      <label className="row">
        Lock color
        <Switch checked={locked} onChange={(event) => setLocked(event.currentTarget.checked)} />
      </label>
      <div className="row">
        <Button type="submit">Save color</Button>
        <output>{saved && `Saved ${saved}`}</output>
      </div>
    </form>
  );
}

export default {
  group: 'Fields',
  render: ColorFieldDemo,
  icon: 'M12 2C10 6 5 10 5 15a7 7 0 0 0 14 0c0-5-5-9-7-13Z M9 15a3 3 0 0 0 3 3',
} satisfies Example;
