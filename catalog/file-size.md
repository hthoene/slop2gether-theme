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
    >2.34 MiB (2,456,789 bytes)</bdi
  >
</div>
<script type="module">
  import { formatFileSize } from '@slop2gether/theme/components/file-size.mjs';

  const size = document.querySelector('#download-size');
  size.textContent = formatFileSize(2456789, size.lang, { binary: true, showBytes: true });
</script>
```

## React

```tsx
import { FileSize } from '@slop2gether/react/file-size';

export function DownloadSize() {
  return <FileSize bytes={2456789} locale="en-US" binary showBytes />;
}
```

## Behavior

- Pass a non-negative safe integer in bytes, such as `file.size`. Sort by the original byte count.
- For `null`, `undefined` or `NaN`, both APIs show `No data` once without units or parentheses.
  Translate it with the `missingLabel` prop or the `missingLabel` option in `formatFileSize`.
  Pass `0` for an empty file to show the localized zero byte count.
- Decimal units advance in steps of 1,000 from bytes to petabytes by default. Enable `binary`
  for steps of 1,024 with IEC symbols (KiB, MiB, GiB, TiB, PiB). In English, 1,048,576 bytes
  appear as 1.05 MB by default or 1 MiB with `binary`.
- The compact size uses up to two decimal places. Enable `showBytes` to append the exact localized
  count in parentheses. Sizes below the first unit threshold show the byte count only once.
- Both APIs use `Intl.NumberFormat` with the runtime locale by default. Pass the same explicit
  locale on the server and client for hydration. React sets `lang` from `locale` and forwards
  native attributes and the ref to the `bdi`.
- [FileInput](file-input.md) and [UploadList](upload-list.md) share this formatter.
  The existing `formatFileSize` export from `components/file-input.mjs` remains available.

Try the [interactive example](../examples/gallery/FileSize.example.tsx).
