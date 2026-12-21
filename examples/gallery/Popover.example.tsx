import { useId } from 'react';
import { Button, FormField, Popover, TextField } from '@slop2gether/react';
import type { Example } from './gallery';

function PopoverDemo() {
  const id = useId();
  return (
    <>
      <Popover label="Edit subject" id={id}>
        <FormField label="Email subject" hint="Close and reopen to continue editing.">
          <TextField defaultValue="The spring guide" />
        </FormField>
        <Button variant="primary" popoverTarget={id} popoverTargetAction="hide">
          Done
        </Button>
      </Popover>
    </>
  );
}

export default {
  group: 'Actions',
  render: PopoverDemo,
  icon: 'M4 3h16v13h-7l-4 4v-4H4z M8 8h8 M8 11h5',
} satisfies Example;
