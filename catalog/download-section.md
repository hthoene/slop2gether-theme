# DownloadSection

Offer a direct link for each platform and architecture. Keep the full filename visible
and give the size when known. Group builds for the same operating system together so
visitors can compare them without first choosing a platform. For a terminal installation,
name the platform and package manager in the command caption.

## HTML

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/download-section.css`.
The latter includes [Section](section.md), [TextLink](text-link.md), [FileSize](file-size.md)
and [CodeBlock](code-block.md).

```html
<div data-s2g-theme="keynote">
  <section class="s2g-section s2g-download-section">
    <header>
      <h2 class="s2g-section-title">Download the score reader</h2>
    </header>
    <div>
      <ul class="s2g-download-files">
        <li>
          <a class="s2g-text-link" href="/reader.dmg" download>
            <strong>macOS · Universal</strong>
            <span>reader.dmg</span>
            <bdi class="s2g-file-size">24 MB</bdi>
          </a>
        </li>
        <li>
          <a class="s2g-text-link" href="/reader-x64.msi" download>
            <strong>Windows · x64</strong>
            <span>reader-x64.msi</span>
            <bdi class="s2g-file-size">18 MB</bdi>
          </a>
        </li>
      </ul>
    </div>
  </section>
</div>
```

Place any CodeBlock figures alongside the list in the same `div`. Wire the copy handler
as shown in [CopyButton](copy-button.md). Copy only the command text, without a prompt.
Keep it selectable if clipboard access fails.

## React

```tsx
import { DownloadSection } from '@slop2gether/react/download-section';

<DownloadSection
  heading="Install Pandoc"
  files={[
    {
      label: 'Linux · Intel / AMD',
      href: '/downloads/pandoc-3.15-linux-amd64.tar.gz',
      children: 'pandoc-3.15-linux-amd64.tar.gz',
      bytes: 38867415,
    },
    {
      label: 'Windows · x64',
      href: '/downloads/pandoc-3.15-windows-x86_64.msi',
      children: 'pandoc-3.15-windows-x86_64.msi',
      bytes: 45932544,
    },
  ]}
  commands={[{ label: 'macOS · Homebrew', text: 'brew install pandoc' }]}
/>;
```

- Supply `files`, `commands` or both. With neither files nor commands the section renders nothing.
- Each file accepts TextLink props with a unique `href`, a platform `label` and optional
  `bytes`. Set `locale` on the section to format sizes. Replace sample paths with your
  files. Links default to `download`. For cross-origin files the server controls delivery.
- Each command accepts CodeBlock props with a unique `label`. Lines wrap by default.
  Localize `wrapLabel` and `copyButtonProps` for the page.
- Choose `headingAs` and an optional `intro` as in Section. Native attributes and the ref
  target the section. Set `aria-disabled="true"` to lock links and command controls.

## Layout and interaction

Each row is one link. Below `38rem` of list width the filename moves below its label and
size. Long names wrap. Adjust `--s2g-download-section-gap` between the list and commands.
Use Section tokens for the overall width and spacing.

Tab visits each link and then the command controls. Enter follows a file link. Enter or
Space on the copy button copies the command without running it.
