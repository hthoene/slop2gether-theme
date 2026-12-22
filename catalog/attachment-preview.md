# AttachmentPreview

Show a local attachment before or after sending a message. Load the base and
`attachment-preview.css` or the full theme. Use [FileInput](file-input.md) for selection.

## HTML

```html
<div data-s2g-theme="keynote">
  <div class="s2g-attachment-preview">
    <div>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path d="M5 2h9l5 5v15H5z M14 2v5h5 M8 12h8 M8 16h6" />
      </svg>
      <span><bdi>Inputs.pdf</bdi><bdi class="s2g-file-size">42 kB</bdi></span>
    </div>
  </div>
</div>
```

Keep these details for unreadable files and unsupported formats. For a decoded raster image,
replace the inner div with a button containing an image with empty alt text and the same span.
Set `type="button"`, `aria-haspopup="dialog"` and a preview label including the name.
Follow it with a [Dialog](dialog.md) containing a div with the file name and close button,
then the full image. Focus the trigger before calling `showModal()`. Keep Escape inside
the dialog and let the browser restore focus. Keep removal outside the preview.

## React

```tsx
import { AttachmentPreview } from '@slop2gether/react/attachment-preview';

export function Proof({ file }: { file: File }) {
  return <AttachmentPreview file={file} />;
}
```

Pass a stable local `File`. Translate `previewLabel(file)` and `closeLabel` and set `locale`
for [FileSize](file-size.md). Set `disabled` to prevent opening the dialog.

The component uses `createImageBitmap` for PNG, APNG, JPEG, WebP, GIF, AVIF and BMP when
supported. Only a still frame up to 1920 pixels on its longest side is exposed as a PNG
object URL. Revoke that URL when the file changes or the preview unmounts. Never embed
a raw document or upload a file to preview it. [MessageComposer](message-composer.md)
keeps the original files in the draft.
