import { useState } from 'react';
import { Checkbox, FormGroup, Radio } from '@slop2gether/react';
import type { Example } from './gallery';

function FormGroupDemo() {
  const [missingTopic, setMissingTopic] = useState(false);

  return (
    <div className="field-demo">
      <FormGroup legend="Email digest" hint="How often should we send updates?">
        <label className="s2g-choice">
          <Radio name="digest" value="daily" />
          Daily
        </label>
        <label className="s2g-choice">
          <Radio name="digest" value="weekly" defaultChecked />
          Weekly
        </label>
      </FormGroup>
      <FormGroup
        legend="Topics (required)"
        hint="Choose one or more topics."
        error={missingTopic ? 'Select a topic to receive the digest.' : null}
        onChange={(event) => setMissingTopic(!event.currentTarget.querySelector(':checked'))}
      >
        <label className="s2g-choice">
          <Checkbox name="topics" value="releases" defaultChecked />
          Product releases
        </label>
        <label className="s2g-choice">
          <Checkbox name="topics" value="events" />
          Community events
        </label>
      </FormGroup>
    </div>
  );
}

export default {
  group: 'Fields',
  render: FormGroupDemo,
  icon: 'M3 4h10 M3 9h4v4H3z M11 11h10 M3 17h4v4H3z M11 19h8',
} satisfies Example;
