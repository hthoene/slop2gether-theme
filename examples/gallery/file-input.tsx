import { useRef, useState } from 'react';
import { Button } from '@slop2gether/react/button';
import { FileInput } from '@slop2gether/react/file-input';
import { FormField } from '@slop2gether/react/form-field';
import { SegmentedControl } from '@slop2gether/react/segmented-control';
import { Select } from '@slop2gether/react/select';
import { SettingRow } from '@slop2gether/react/setting-row';
import { Switch } from '@slop2gether/react/switch';
import { formatFileSize } from '@slop2gether/theme/components/file-size.mjs';
import { portrait } from './portrait';

const maxFileSize = 2_500_000;
const maxTotalSize = 3_000_000;

function addSamples(field: HTMLInputElement | null) {
  if (!field) return;
  const image = new Image();
  image.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 96;
    const context = canvas.getContext('2d');
    if (!context) return;
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (!blob || !field.isConnected || field.matches('[aria-disabled="true"]')) return;
      const photo = new File([blob], 'Élodie.png', { type: blob.type });
      const samples = new DataTransfer();
      samples.items.add(new File([], 'Draft.pdf', { type: 'application/pdf' }));
      samples.items.add(new File(['Sample notes'], 'Résumé.txt', { type: 'text/plain' }));
      samples.items.add(photo);
      samples.items.add(photo);
      field.files = samples.files;
      field.focus();
      field.dispatchEvent(new Event('input', { bubbles: true }));
      field.dispatchEvent(new Event('change', { bubbles: true }));
    });
  };
  image.src = portrait;
}

export function FileInputDemo() {
  const attachments = useRef<HTMLInputElement>(null);
  const [locked, setLocked] = useState(false);
  const [limitFiles, setLimitFiles] = useState(false);
  const [ignoreAccents, setIgnoreAccents] = useState(false);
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
      <SettingRow label="Lock both file fields">
        <Switch checked={locked} onChange={(event) => setLocked(event.currentTarget.checked)} />
      </SettingRow>
      <FormField
        label="Cover image"
        hint={
          locked
            ? 'Cover image locked.'
            : 'Choose an image or tab to the field and paste a screenshot.'
        }
      >
        <FileInput
          name="cover"
          aria-disabled={locked}
          pasteFiles
          accept="image/*"
          validateAccept
          formatError="Choose an image file."
          previewImages
          clearLabel="Remove cover image"
          {...sizeProps}
        />
      </FormField>
      <SettingRow label="Ignore accents">
        <Switch
          checked={ignoreAccents}
          onChange={(event) => setIgnoreAccents(event.currentTarget.checked)}
        />
      </SettingRow>
      <SettingRow label="Limit to 4 attachments">
        <Switch
          checked={limitFiles}
          onChange={(event) => setLimitFiles(event.currentTarget.checked)}
        />
      </SettingRow>
      <FormField
        label="Attachments"
        hint={
          locked
            ? 'Search, filter or sort the selection. Files stay in the form.'
            : `Nonempty PDF or PNG files, up to ${perFile} each and ${total} total. ` +
              'Add the samples, sort by size and copy the invalid file names. ' +
              'Try “resume” with “Ignore accents” on. Files stay on your device.'
        }
      >
        <FileInput
          ref={attachments}
          {...sizeProps}
          showTotalSize={showFileSize}
          showRemainingSize={showFileSize}
          name="attachments"
          aria-disabled={locked ? 'true' : 'false'}
          pasteFiles
          multiple
          appendFiles
          duplicateHint="Possible duplicate"
          duplicatesOnlyLabel="Possible duplicates only"
          searchLabel="Search by file name"
          ignoreAccents={ignoreAccents}
          invalidOnlyLabel="Invalid only"
          largestFirstLabel="Largest first"
          firstErrorLabel="Go to first invalid file"
          copyInvalidLabel="Copy invalid file names"
          copyErrorMessage="Copy failed"
          removeInvalidLabel="Remove invalid files"
          clearAllLabel="Clear all attachments"
          undoRemovalLabel="Undo removal"
          previewImages
          dropLabel={
            locked
              ? 'Attachments locked'
              : 'Choose or drop files, or tab here to paste (Ctrl+V or ⌘V)'
          }
          accept=".pdf,.png,application/pdf,image/png"
          validateAccept
          fileCount
          unlimitedCountLabel={(count) =>
            `${count} ${count === 1 ? 'attachment' : 'attachments'} selected`
          }
          maxFiles={limitFiles ? 4 : undefined}
          minFileSize={1}
          maxFileSize={maxFileSize}
          maxTotalSize={maxTotalSize}
          formatError="Choose a PDF or PNG file."
        />
      </FormField>
      <div className="row">
        <Button variant="primary" disabled={locked} onClick={() => addSamples(attachments.current)}>
          Add 4 sample files
        </Button>
        <Button disabled={locked} type="reset">
          Clear both file fields
        </Button>
      </div>
    </form>
  );
}
