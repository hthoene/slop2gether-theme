import { Button, FileInput, FormField } from '@slop2gether/react';

export function FileInputDemo() {
  return (
    <form className="field-demo" onSubmit={(event) => event.preventDefault()}>
      <FormField label="Cover image" hint="Choose one image.">
        <FileInput accept="image/*" />
      </FormField>
      <FormField label="Attachments" hint="Choose one or more files.">
        <FileInput multiple />
      </FormField>
      <p>Files stay on your device.</p>
      <div>
        <Button type="reset">Clear selections</Button>
      </div>
    </form>
  );
}
