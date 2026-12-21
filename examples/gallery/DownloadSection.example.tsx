import { DownloadSection } from '@slop2gether/react';
import type { Example } from './gallery';

function release(label: string, filename: string, bytes: number) {
  return {
    label,
    href: `https://github.com/jgm/pandoc/releases/download/3.15/${filename}`,
    children: filename,
    bytes,
  };
}

function DownloadSectionDemo() {
  return (
    <DownloadSection
      heading="Pandoc for the EPUB workshop"
      headingAs="h3"
      intro="Install Pandoc before class. We’ll turn your Markdown chapters and cover art into a single EPUB."
      style={{
        '--s2g-section-max-width': '44rem',
        '--s2g-section-padding': 'var(--s2g-space-3) 0',
      }}
      locale="en"
      files={[
        release('macOS · Apple silicon', 'pandoc-3.15-arm64-macOS.pkg', 46_338_779),
        release('macOS · Intel', 'pandoc-3.15-x86_64-macOS.pkg', 30_471_104),
        release('Windows · x64', 'pandoc-3.15-windows-x86_64.msi', 45_932_544),
        release('Linux · Intel / AMD', 'pandoc-3.15-linux-amd64.tar.gz', 38_867_415),
        release('Linux · ARM64', 'pandoc-3.15-linux-arm64.tar.gz', 41_672_664),
      ]}
      commands={[
        {
          label: 'Windows alternative · WinGet in PowerShell',
          text: 'winget install --source winget --exact --id JohnMacFarlane.Pandoc',
          copyButtonProps: { children: 'Copy command', successDurationMs: 2000 },
        },
      ]}
    />
  );
}

export default {
  fullWidth: true,
  group: 'Layout',
  render: DownloadSectionDemo,
  icon: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
} satisfies Example;
