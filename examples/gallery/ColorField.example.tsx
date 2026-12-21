import { useState } from 'react';
import { ColorField } from '@slop2gether/react';
import type { Example } from './gallery';

function ColorFieldDemo() {
  const [color, setColor] = useState('#168A73');

  return (
    <div className="field-demo">
      <ColorField label="Calendar color" name="color" value={color} onValueChange={setColor} />
      <div className="row">
        <span>Current color</span>
        <code>{color}</code>
      </div>
    </div>
  );
}

export default {
  group: 'Fields',
  render: ColorFieldDemo,
  icon: 'M12 2C10 6 5 10 5 15a7 7 0 0 0 14 0c0-5-5-9-7-13Z M9 15a3 3 0 0 0 3 3',
} satisfies Example;
