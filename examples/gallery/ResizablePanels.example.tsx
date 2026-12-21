import { useState } from 'react';
import {
  FormField,
  ResizablePanels,
  Switch,
  Textarea,
  TextField,
  Typography,
} from '@slop2gether/react';
import type { Example } from './gallery';

const initialDraft = 'Meet at the north pier at 7 am. Bring a camera and a tripod.';

function ResizablePanelsDemo() {
  const [limited, setLimited] = useState(false);
  const [size, setSize] = useState(35);
  const [draft, setDraft] = useState(initialDraft);

  return (
    <div className="field-demo">
      <label className="row" style={{ justifySelf: 'start' }}>
        <Switch
          checked={limited}
          onChange={(event) => {
            setLimited(event.currentTarget.checked);
            if (event.currentTarget.checked) setSize(Math.max(40, Math.min(60, size)));
          }}
        />
        Limit draft to 40–60%
      </label>
      <ResizablePanels
        firstLabel="Draft"
        secondLabel="Preview"
        resetLabel="Reset panel sizes"
        minSize={limited ? 40 : undefined}
        maxSize={limited ? 60 : undefined}
        size={size}
        onSizeChange={setSize}
        style={{ '--s2g-panels-height': '11rem', '--s2g-panels-stacked-height': '26rem' }}
      >
        <div style={{ padding: 'var(--s2g-space-1)' }}>
          <FormField label="Draft">
            <Textarea rows={4} value={draft} onChange={(event) => setDraft(event.target.value)} />
          </FormField>
        </div>
        <div style={{ padding: 'var(--s2g-space-1)' }}>
          <FormField label="Preview title">
            <TextField defaultValue="Photo walk" />
          </FormField>
          <p style={{ whiteSpace: 'pre-wrap' }}>{draft || 'Your preview will appear here.'}</p>
        </div>
      </ResizablePanels>
      <Typography variant="caption">
        Draft {size}% · Preview {100 - size}% · Drag the divider or use the arrow keys, Home and
        End. Use the reset button to restore the draft to {limited ? 40 : 35}%.
      </Typography>
    </div>
  );
}

export default {
  group: 'Layout',
  render: ResizablePanelsDemo,
  icon: 'M3 4h6v16H3z M15 4h6v16h-6z M12 9v6',
} satisfies Example;
