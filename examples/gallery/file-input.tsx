import { Button, FileInput, FormField } from '@slop2gether/react';

export function FileInputDemo() {
  return (
    <form className="field-demo" onSubmit={(event) => event.preventDefault()}>
      <FormField label="Cover image" hint="Choose one image.">
        <FileInput accept="image/*" />
      </FormField>
      <FormField
        label="Attachments"
        hint="Remove files individually with the × button. Files stay on your device."
      >
        <FileInput name="attachments" multiple dropLabel="Drop files here or choose files" />
      </FormField>
      <div>
        <Button type="reset">Clear selections</Button>
      </div>
    </form>
  );
}
