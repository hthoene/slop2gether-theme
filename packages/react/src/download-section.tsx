import { forwardRef, useState } from 'react';
import { CodeBlock, type CodeBlockProps } from './code-block.js';
import { classes } from './control.js';
import { FileSize } from './file-size.js';
import { Section, type SectionProps } from './section.js';
import { SegmentedControl } from './segmented-control.js';
import { TextLink, type TextLinkProps } from './text-link.js';

export type DownloadFile = TextLinkProps & {
  label: string;
  bytes?: number;
};

export type DownloadPlatform = { value: string; label: string } & (
  { files: readonly DownloadFile[]; command?: never } | { command: CodeBlockProps; files?: never }
);

export type DownloadSectionProps = Omit<SectionProps, 'children' | 'defaultValue'> & {
  platforms: readonly DownloadPlatform[];
  platformLabel?: string;
  locale?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
};

function DownloadFiles({
  files,
  locale,
  disabled,
}: {
  files: readonly DownloadFile[];
  locale?: string;
  disabled?: TextLinkProps['aria-disabled'];
}) {
  return (
    <ul className="s2g-download-files">
      {files.map(({ label, bytes, ...link }) => (
        <li key={link.href}>
          <strong>{label}</strong>
          <TextLink download {...link} aria-disabled={disabled || link['aria-disabled']} />
          {bytes != null && <FileSize bytes={bytes} locale={locale} />}
        </li>
      ))}
    </ul>
  );
}

export const DownloadSection = forwardRef<HTMLElement, DownloadSectionProps>(
  function DownloadSection(
    {
      platforms,
      platformLabel = 'Platform',
      locale,
      value,
      defaultValue,
      onValueChange,
      className,
      ...props
    },
    ref,
  ) {
    const [selected, setSelected] = useState(defaultValue);
    const items = platforms.filter((item) => item.command || item.files.length);
    const active = items.find((item) => item.value === (value ?? selected)) ?? items[0];
    if (!active) return null;
    const disabled = props['aria-disabled'] === true || props['aria-disabled'] === 'true';

    return (
      <Section {...props} ref={ref} className={classes('s2g-download-section', className)}>
        <SegmentedControl
          label={platformLabel}
          items={items}
          value={active.value}
          aria-disabled={disabled}
          onValueChange={(next) => {
            if (value === undefined) setSelected(next);
            onValueChange?.(next);
          }}
        />
        <div className="s2g-download-options">
          {items.map(({ value, files, command }) => (
            <div key={value} aria-hidden={value !== active.value}>
              {files ? (
                <DownloadFiles files={files} locale={locale} disabled={disabled} />
              ) : (
                <CodeBlock
                  defaultWrap
                  {...command}
                  aria-disabled={disabled || command['aria-disabled']}
                />
              )}
            </div>
          ))}
        </div>
      </Section>
    );
  },
);
