import { useState } from 'react';
import {
  FormField,
  ResizablePanels,
  SettingRow,
  Switch,
  Textarea,
  TextField,
  Typography,
} from '@slop2gether/react';
import type { Example } from './gallery';

const initialDraft = 'Meet at the north pier at 7 am. Bring a camera and a tripod.';
const initialTitle = 'Photo walk';

function ResizablePanelsDemo() {
  const [locked, setLocked] = useState(false);
  const [limited, setLimited] = useState(false);
  const [size, setSize] = useState(35);
  const [draft, setDraft] = useState(initialDraft);
  const [title, setTitle] = useState(initialTitle);
  const error = title.trim() ? null : 'Enter a preview title.';

  return (
    <div className="field-demo">
      <SettingRow
        label="Lock panel layout"
        description="Keep the current split while editing the visible fields."
      >
        <Switch checked={locked} onChange={(event) => setLocked(event.currentTarget.checked)} />
      </SettingRow>
      <SettingRow label="Limit draft to 40–60%">
        <Switch
          aria-disabled={locked}
          checked={limited}
          onChange={(event) => {
            setLimited(event.currentTarget.checked);
            if (event.currentTarget.checked) setSize(Math.max(40, Math.min(60, size)));
          }}
        />
      </SettingRow>
      <ResizablePanels
        aria-disabled={locked}
        firstLabel="Draft"
        secondLabel="Preview"
        collapsible={{
          panel: 'second',
          collapseLabel: 'Hide preview',
          expandLabel: 'Show preview',
          dirty: title !== initialTitle,
          error,
        }}
        resetLabel="Reset panel sizes"
        minSize={limited ? 40 : undefined}
        maxSize={limited ? 60 : undefined}
        size={size}
        onSizeChange={setSize}
        style={{ '--s2g-panels-height': '11rem', '--s2g-panels-stacked-height': '26rem' }}
      >
        <FormField
          label="Draft"
          style={{
            padding: 'var(--s2g-space-1)',
            blockSize: '100%',
            boxSizing: 'border-box',
            gridTemplateRows: 'auto 1fr',
          }}
        >
          <Textarea
            style={{ resize: 'none', alignSelf: 'stretch' }}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
        </FormField>
        <div style={{ padding: 'var(--s2g-space-1)' }}>
          <FormField label="Preview title (required)" error={error}>
            <TextField required value={title} onChange={(event) => setTitle(event.target.value)} />
          </FormField>
          <Typography style={{ whiteSpace: 'pre-wrap', marginBlockStart: 'var(--s2g-space-2)' }}>
            {draft || 'Your preview will appear here.'}
          </Typography>
        </div>
      </ResizablePanels>
      <Typography variant="caption">
        Split when open · Draft {size}% · Preview {100 - size}%.{' '}
        {locked
          ? 'Unlock to resize the panels, reset the split or toggle the preview.'
          : 'Drag the divider or use the arrow keys, Home and End.'}{' '}
        Reset restores the draft to {limited ? 40 : 35}%.
      </Typography>
      <Typography variant="caption">
        When the preview is hidden, a dot marks unsaved title changes and an exclamation mark
        indicates an empty title. Type “{initialTitle}” in the preview title to clear both markers.
      </Typography>
    </div>
  );
}

export default {
  fullWidth: true,
  group: 'Layout',
  render: ResizablePanelsDemo,
  icon: 'M3 4h6v16H3z M15 4h6v16h-6z M12 9v6',
} satisfies Example;
