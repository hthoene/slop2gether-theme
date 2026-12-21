import { useState } from 'react';
import { Button, FileInput, FormField, Select } from '@slop2gether/react';
import { formatFileSize } from '@slop2gether/theme/components/file-input.mjs';

const maxFileSize = 2_500_000;
const maxTotalSize = 3_000_000;

export function FileInputDemo() {
  const [locale, setLocale] = useState('en-US');
  const sizeProps = locale === 'hidden' ? {} : { showFileSize: true, locale };
  const perFile = formatFileSize(maxFileSize, sizeProps.locale);
  const total = formatFileSize(maxTotalSize, sizeProps.locale);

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
      <FormField
        label="Cover image"
        hint="Choose an image or tab to the field and paste a screenshot."
      >
        <FileInput
          name="cover"
          pasteFiles
          accept="image/*"
          validateAccept
          formatError="Choose an image file."
          previewImages
          clearLabel="Remove cover image"
          {...sizeProps}
        />
      </FormField>
      <FormField
        label="Attachments"
        hint={
          `Nonempty PDF or PNG files, up to ${perFile} each and ${total} total. ` +
          'Add a file twice to see the duplicate hint. Files stay on your device.'
        }
      >
        <FileInput
          {...sizeProps}
          showTotalSize={locale !== 'hidden'}
          showRemainingSize={locale !== 'hidden'}
          name="attachments"
          pasteFiles
          multiple
          appendFiles
          duplicateHint="Possible duplicate"
          removeInvalidLabel="Remove invalid files"
          clearAllLabel="Clear all attachments"
          previewImages
          dropLabel="Choose or drop files, or tab here to paste (Ctrl+V or ⌘V)"
          accept=".pdf,.png,application/pdf,image/png"
          validateAccept
          fileCount
          maxFiles={3}
          minFileSize={1}
          maxFileSize={maxFileSize}
          maxTotalSize={maxTotalSize}
          formatError="Choose a PDF or PNG file."
        />
      </FormField>
      <div>
        <Button type="reset">Clear both file fields</Button>
      </div>
    </form>
  );
}
