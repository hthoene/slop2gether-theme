import { useState } from 'react';
import { CopyButton, FormField, Slider, TextField } from '@slop2gether/react';
import type { Example } from './gallery';

const icon = 'M9 9h12v12H9z M5 15H3V3h12v2';

function CopyButtonDemo() {
  const [code, setCode] = useState('STUDIO-4826');
  const [seconds, setSeconds] = useState(3);

  return (
    <div className="field-demo">
      <FormField label="Invite code">
        <TextField value={code} onChange={(event) => setCode(event.target.value)} />
      </FormField>
      <Slider
        label="Copy confirmation"
        min={0}
        max={10}
        value={seconds}
        formatValue={(value) => (value ? `${value} s` : 'Keep visible')}
        onChange={(event) => setSeconds(event.currentTarget.valueAsNumber)}
      />
      <CopyButton
        text={code}
        aria-disabled={!code}
        successDurationMs={seconds ? seconds * 1000 : undefined}
        successMessage="Code copied"
        errorMessage="Copy failed. Select and copy the code manually."
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d={icon} />
        </svg>
        Copy code
      </CopyButton>
      <FormField label="Paste here to check">
        <TextField placeholder="Paste the invite code" />
      </FormField>
    </div>
  );
}

export default { group: 'Actions', render: CopyButtonDemo, icon } satisfies Example;
