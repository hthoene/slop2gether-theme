import { Card, FormField, ResponsiveGrid, TextField } from '@slop2gether/react';
import type { Example } from './gallery';

function ResponsiveGridDemo() {
  return (
    <div className="field-demo">
      <ResponsiveGrid>
        <Card heading="Photo workshop" headingAs="h3">
          North Pier Studio · Saturday, 10 am
        </Card>
        <Card heading="Contact" headingAs="h3">
          photography-workshops@northpier.example.com
        </Card>
      </ResponsiveGrid>
      <ResponsiveGrid style={{ '--s2g-grid-min-width': '12rem' }}>
        <FormField label="Attendee">
          <TextField defaultValue="Alex Rivera" />
        </FormField>
        <FormField label="Email">
          <TextField type="email" defaultValue="alex@example.com" />
        </FormField>
        <FormField label="Camera">
          <TextField placeholder="Model (optional)" />
        </FormField>
      </ResponsiveGrid>
    </div>
  );
}

export default {
  fullWidth: true,
  group: 'Layout',
  render: ResponsiveGridDemo,
  icon: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
} satisfies Example;
