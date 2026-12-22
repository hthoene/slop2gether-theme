import { useState } from 'react';
import {
  Button,
  FormField,
  PageHeader,
  PageLayout,
  SegmentedControl,
  Stack,
  Textarea,
  TextField,
  Typography,
} from '@slop2gether/react';
import type { Example } from './gallery';

function PageLayoutDemo() {
  const [width, setWidth] = useState<'wide' | 'narrow'>('narrow');
  const [sent, setSent] = useState('');

  return (
    <Stack>
      <SegmentedControl
        label="Page width"
        value={width}
        onValueChange={(value) => setWidth(value === 'wide' ? 'wide' : 'narrow')}
        items={[
          { value: 'narrow', label: 'Narrow' },
          { value: 'wide', label: 'Wide' },
        ]}
      />
      <PageLayout
        width={width}
        style={{ '--s2g-page-layout-min-height': '0' }}
        footer={
          <footer>
            <Typography variant="caption">Lost property desk, Sandholm pier</Typography>
          </footer>
        }
      >
        <PageHeader
          heading="Report a lost item"
          headingAs="h3"
          description="We search every boat after the last crossing."
        />
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setSent(String(new FormData(event.currentTarget).get('item')));
          }}
        >
          <Stack>
            <FormField label="What did you lose?">
              <TextField name="item" required />
            </FormField>
            <FormField label="Where did you sit?" hint="Deck, saloon or next to the bikes">
              <Textarea name="place" rows={2} />
            </FormField>
            <Stack direction="row">
              <Button type="submit" variant="primary">
                Send report
              </Button>
              <span role="status">{sent && `Report for “${sent}” stays in this preview.`}</span>
            </Stack>
          </Stack>
        </form>
      </PageLayout>
    </Stack>
  );
}

export default {
  group: 'Layout',
  render: PageLayoutDemo,
  icon: 'M4 3h16v18H4z M8 8h8 M8 12h8 M8 16h5',
} satisfies Example;
