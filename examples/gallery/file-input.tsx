import { useState } from 'react';
import { Button, FileInput, FormField, Select } from '@slop2gether/react';

export function FileInputDemo() {
  const [locale, setLocale] = useState('en-US');
  const sizeProps = locale === 'hidden' ? {} : { showFileSize: true, locale };

  return (
    <form className="field-demo" onSubmit={(event) => event.preventDefault()}>
      <FormField label="File sizes">
        <Select value={locale} onChange={(event) => setLocale(event.target.value)}>
          <option value="en-US">English</option>
          <option value="de-DE">Deutsch</option>
          <option value="ar-EG">العربية</option>
          <option value="hidden">Hidden</option>
        </Select>
      </FormField>
      <FormField label="Cover image" hint="Choose an image to preview it here.">
        <FileInput accept="image/*" previewImages {...sizeProps} />
      </FormField>
      <FormField
        label="Attachments"
        hint="Up to 3 PDF or PNG files, 2 MB each and 3 MB total. Files stay on your device."
      >
        <FileInput
          {...sizeProps}
          showTotalSize={locale !== 'hidden'}
          name="attachments"
          multiple
          clearAllLabel="Clear all attachments"
          previewImages
          dropLabel="Drop files here or choose files"
          accept=".pdf,.png,application/pdf,image/png"
          validateAccept
          maxFiles={3}
          maxFileSize={2_000_000}
          maxTotalSize={3_000_000}
          formatError="Choose a PDF or PNG file."
          sizeError="File exceeds the 2 MB limit."
          totalSizeError="Remove files to stay within the 3 MB total limit."
        />
      </FormField>
      <div>
        <Button type="reset">Clear both file fields</Button>
      </div>
    </form>
  );
}
