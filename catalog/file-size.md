# FileSize

Show a file size, download total or storage limit in running text or a [DataTable](data-table.md).
Use [FormattedNumber](formatted-number.md) when the unit should stay fixed.

## HTML

Load `base.css` and `components/file-size.css`. Keep the size and optional byte count in one
`bdi` to isolate them from the surrounding text direction.

```html
<div data-s2g-theme="daylight">
  Download size
  <bdi class="s2g-file-size" id="download-size" dir="auto" lang="en-US"
    >2.46 MB (2,456,789 bytes)</bdi
  >
</div>
<script type="module">
  import { formatFileSize } from '@slop2gether/theme/components/file-size.mjs';

  const size = document.querySelector('#download-size');
  size.textContent = formatFileSize(2456789, size.lang, { showBytes: true });
</script>
```

## React

```tsx
import { FileSize } from '@slop2gether/react/file-size';

export function DownloadSize() {
  return <FileSize bytes={2456789} locale="en-US" showBytes />;
}
```

## Behavior

- Pass a non-negative safe integer in bytes, such as `file.size`. Sort by the original byte count.
- Units advance in steps of 1,000 from bytes to petabytes. The compact size uses up to two
  decimal places. Enable `showBytes` to append the exact localized count in parentheses.
  Values below 1,000 already display the byte count once.
- Both APIs use `Intl.NumberFormat` with the runtime locale by default. Pass the same explicit
  locale on the server and client for hydration. React sets `lang` from `locale` and forwards
  native attributes and the ref to the `bdi`.
- [FileInput](file-input.md) and [UploadList](upload-list.md) share this formatter.
  The existing `formatFileSize` export from `components/file-input.mjs` remains available.

Try the [interactive example](../examples/gallery/FileSize.example.tsx).
