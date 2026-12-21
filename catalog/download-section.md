# DownloadSection

Help visitors choose the right build before they download. Use short platform names.
Identify each file by its architecture or purpose, keep the full filename visible and
give the size when known. Show a shell command only when the package manager is clear.

## HTML

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/download-section.css`.
The latter includes [Section](section.md), [SegmentedControl](segmented-control.md),
[TextLink](text-link.md), [FileSize](file-size.md) and [CodeBlock](code-block.md).

```html
<div data-s2g-theme="keynote">
  <section class="s2g-section s2g-download-section" id="reader">
    <header>
      <h2 class="s2g-section-title">Download the score reader</h2>
    </header>
    <div>
      <div class="s2g-segmented-control" role="radiogroup" aria-label="Platform">
        <label><input type="radio" name="reader-os" value="mac" checked />macOS</label>
        <label><input type="radio" name="reader-os" value="win" />Windows</label>
      </div>
      <div class="s2g-download-options">
        <div data-platform="mac" aria-hidden="false">
          <ul class="s2g-download-files">
            <li>
              <strong>Universal</strong>
              <a class="s2g-text-link" href="/reader.dmg" download>reader.dmg</a>
              <bdi class="s2g-file-size">24 MB</bdi>
            </li>
          </ul>
        </div>
        <div data-platform="win" aria-hidden="true">
          <ul class="s2g-download-files">
            <li>
              <strong>64-bit installer</strong>
              <a class="s2g-text-link" href="/reader-x64.msi" download>reader-x64.msi</a>
              <bdi class="s2g-file-size">18 MB</bdi>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</div>
<script type="module">
  const section = document.querySelector('#reader');
  const group = section.querySelector('.s2g-segmented-control');
  function selectPlatform() {
    const value = group.querySelector(':checked').value;
    for (const option of section.querySelectorAll('[data-platform]')) {
      option.setAttribute('aria-hidden', String(option.dataset.platform !== value));
    }
  }
  group.addEventListener('change', selectPlatform);
  selectPlatform();
</script>
```

Use a unique radio name per section. Match each value to one option. For a terminal
installation, replace the list inside that option with the CodeBlock markup and wire
its copy handler as shown in [CopyButton](copy-button.md). Copy only the command text,
without a prompt. Keep it selectable if clipboard access fails.

## React

```tsx
import { DownloadSection } from '@slop2gether/react/download-section';

<DownloadSection
  heading="Install Pandoc"
  platforms={[
    {
      value: 'linux',
      label: 'Linux',
      files: [
        {
          label: 'Intel / AMD',
          href: '/downloads/pandoc-3.15-linux-amd64.tar.gz',
          children: 'pandoc-3.15-linux-amd64.tar.gz',
          bytes: 38867415,
        },
      ],
    },
    {
      value: 'mac',
      label: 'macOS',
      command: { label: 'Homebrew', text: 'brew install pandoc' },
    },
  ]}
/>;
```

- Give each platform a unique `value`, a `label` and either `files` or a `command`.
  Empty file lists are skipped. With no available platforms the section renders nothing.
- Each file accepts TextLink props with a unique `href`, a separate `label` and optional
  `bytes`. Set `locale` on the section to format sizes. Replace sample paths with your
  files. Links default to `download`. For cross-origin files the server controls delivery.
- A command accepts CodeBlock props. Lines wrap by default. Localize `platformLabel`
  (default `Platform`), `wrapLabel` and `copyButtonProps` for the page.
- Set `defaultValue` for an initial selection or control `value` with `onValueChange`.
  The first available platform is shown if the requested value is missing.
  Section props such as `intro` and `headingAs`, native attributes and the ref target Section.
  Set `aria-disabled="true"` to lock the selection, links and command controls.

## Layout and interaction

Tab enters the selected radio. Arrow keys select a platform and Space checks the focused
radio. Tab continues to the active downloads or command controls. Enter follows a file
link. Enter or Space on the copy button copies the command without running it.

The options share a grid cell so the tallest sets the height. Inactive content stays
out of the tab order and the accessibility tree. Line wrapping preferences survive
platform changes. Below `36rem` of list width the filename moves below its label and size.
Adjust `--s2g-download-section-gap` between the selector and options. Use Section tokens
for the overall width and spacing.
