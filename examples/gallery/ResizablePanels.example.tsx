import { useState } from 'react';
import { Card, FormField, ResizablePanels, Textarea, Typography } from '@slop2gether/react';
import type { Example } from './gallery';

function ResizablePanelsDemo() {
  const [size, setSize] = useState(50);
  const [draft, setDraft] = useState(
    'Meet at the north pier at 7 am. Bring a camera and a tripod.',
  );

  return (
    <div className="field-demo">
      <ResizablePanels
        firstLabel="Draft"
        secondLabel="Preview"
        size={size}
        onSizeChange={setSize}
        style={{ '--s2g-panels-height': '10rem' }}
      >
        <div style={{ padding: 'var(--s2g-space-1)' }}>
          <FormField label="Draft">
            <Textarea rows={4} value={draft} onChange={(event) => setDraft(event.target.value)} />
          </FormField>
        </div>
        <Card
          heading="Photo walk"
          headingAs="h3"
          style={{
            '--s2g-card-background': 'var(--s2g-surface-raised)',
            '--s2g-card-padding': 'var(--s2g-space-4)',
            whiteSpace: 'pre-wrap',
          }}
        >
          {draft || 'Your preview will appear here.'}
        </Card>
      </ResizablePanels>
      <Typography variant="caption">
        Draft {size}% · Preview {100 - size}% · Drag the divider or focus it and use the arrow keys.
      </Typography>
    </div>
  );
}

export default {
  group: 'Layout',
  render: ResizablePanelsDemo,
  icon: 'M3 4h6v16H3z M15 4h6v16h-6z M12 9v6',
} satisfies Example;
