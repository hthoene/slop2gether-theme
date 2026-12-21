import { useState } from 'react';
import { Button, FileInput, FormField, SegmentedControl, Select } from '@slop2gether/react';
import { formatFileSize } from '@slop2gether/theme/components/file-size.mjs';

const maxFileSize = 2_500_000;
const maxTotalSize = 3_000_000;

export function FileInputDemo() {
  const [locale, setLocale] = useState('en-US');
  const [units, setUnits] = useState('decimal');
  const showFileSize = locale !== 'hidden';
  const binary = units === 'binary';
  const sizeProps = { showFileSize, locale: showFileSize ? locale : undefined, binary };
  const perFile = formatFileSize(maxFileSize, sizeProps.locale, { binary });
  const total = formatFileSize(maxTotalSize, sizeProps.locale, { binary });

  return (
    <form className="field-demo" onSubmit={(event) => event.preventDefault()}>
      <SegmentedControl
        label="Units"
        value={units}
        onValueChange={setUnits}
        items={[
          { value: 'decimal', label: 'Decimal' },
          { value: 'binary', label: 'Binary' },
        ]}
      />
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
          'Add a file twice to try the duplicate filter. Files stay on your device.'
        }
      >
        <FileInput
          {...sizeProps}
          showTotalSize={showFileSize}
          showRemainingSize={showFileSize}
          name="attachments"
          pasteFiles
          multiple
          appendFiles
          duplicateHint="Possible duplicate"
          duplicatesOnlyLabel="Possible duplicates only"
          invalidOnlyLabel="Invalid only"
          firstErrorLabel="Go to first invalid file"
          removeInvalidLabel="Remove invalid files"
          clearAllLabel="Clear all attachments"
          undoRemovalLabel="Undo removal"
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
