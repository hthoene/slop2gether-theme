import { Button, FileInput, FormField } from '@slop2gether/react';

export function FileInputDemo() {
  return (
    <form className="field-demo" onSubmit={(event) => event.preventDefault()}>
      <FormField label="Cover image" hint="Choose an image to preview it here.">
        <FileInput accept="image/*" previewImages />
      </FormField>
      <FormField label="Attachments" hint="PDF or PNG, up to 2 MB each. Files stay on your device.">
        <FileInput
          name="attachments"
          multiple
          previewImages
          dropLabel="Drop files here or choose files"
          accept=".pdf,.png,application/pdf,image/png"
          validateAccept
          maxFileSize={2_000_000}
          formatError="Choose a PDF or PNG file."
          sizeError="File exceeds the 2 MB limit."
        />
      </FormField>
      <div>
        <Button type="reset">Clear selections</Button>
      </div>
    </form>
  );
}
