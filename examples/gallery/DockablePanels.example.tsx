import { useId, useState } from 'react';
import {
  DockablePanels,
  FormField,
  FormGroup,
  Radio,
  Stack,
  Textarea,
  TextField,
  Typography,
} from '@slop2gether/react';
import type { Example } from './gallery';
import { NorthPoint } from './north-point';

const plates = [
  ['both', 'Overprint'],
  ['blue', 'Prussian blue'],
  ['red', 'Vermilion'],
];

const referencePanels = [
  {
    id: 'paper',
    label: 'Paper',
    position: 'right',
    content: (
      <Stack>
        <strong>Natural white rag</strong>
        <span>250 g/m² · Cold pressed</span>
        <span>
          Sheet 380 × 280 mm
          <br />
          Image 300 × 200 mm
        </span>
      </Stack>
    ),
  },
  {
    id: 'notes',
    label: 'Proof notes',
    position: 'bottom',
    content: (
      <Textarea
        aria-label="Proof notes"
        autoGrow
        rows={2}
        defaultValue="Check the red reflection below the sun before printing the full edition."
      />
    ),
  },
] as const;

function DockablePanelsDemo() {
  const name = useId();
  const [ink, setInk] = useState('both');
  const [title, setTitle] = useState('North Point');
  const [edition, setEdition] = useState('3 / 25');
  return (
    <Stack gap="small">
      <DockablePanels
        title="Breakwater Press / Print proof"
        panels={[
          {
            id: 'plates',
            label: 'Plates',
            position: 'left',
            content: (
              <FormGroup legend="Show on paper">
                {plates.map(([value, label]) => (
                  <label key={value} className="s2g-choice">
                    <Radio name={name} checked={ink === value} onChange={() => setInk(value)} />
                    {label}
                  </label>
                ))}
              </FormGroup>
            ),
          },
          {
            id: 'edition',
            label: 'Edition',
            position: 'right',
            content: (
              <Stack>
                <FormField label="Print title">
                  <TextField value={title} onChange={(event) => setTitle(event.target.value)} />
                </FormField>
                <FormField label="Impression">
                  <TextField value={edition} onChange={(event) => setEdition(event.target.value)} />
                </FormField>
              </Stack>
            ),
          },
          ...referencePanels,
        ]}
      >
        <Stack style={{ maxInlineSize: '32rem', marginInline: 'auto' }}>
          <NorthPoint ink={ink} />
          <Stack direction="row" justify="space-between">
            <strong>{title}</strong>
            <span>{edition}</span>
          </Stack>
        </Stack>
      </DockablePanels>
      <Typography variant="caption">
        Drag a tab or use the arrow beside it to move or hide a panel. Reopen it from Panels. Reset
        layout keeps your proof edits.
      </Typography>
    </Stack>
  );
}

export default {
  fullWidth: true,
  group: 'Layout',
  render: DockablePanelsDemo,
  icon: 'M3 4h18v16H3z M8 4v11 M16 4v11 M3 15h18',
} satisfies Example;
