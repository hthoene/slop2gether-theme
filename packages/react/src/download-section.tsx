'use client';

import { forwardRef } from 'react';
import { CodeBlock, type CodeBlockProps } from './code-block.js';
import { classes } from './control.js';
import { FileSize } from './file-size.js';
import { Section, type SectionProps } from './section.js';
import { TextLink, type TextLinkProps } from './text-link.js';
import { useLocale } from './language.js';

export type DownloadFile = TextLinkProps & {
  label: string;
  bytes?: number;
};

export type DownloadSectionProps = Omit<SectionProps, 'children'> & {
  files?: readonly DownloadFile[];
  commands?: readonly CodeBlockProps[];
  locale?: string;
};

export const DownloadSection = forwardRef<HTMLElement, DownloadSectionProps>(
  function DownloadSection(
    { files = [], commands = [], locale: ownLocale, className, ...props },
    ref,
  ) {
    const locale = useLocale(ownLocale);
    if (!files.length && !commands.length) return null;
    const disabled = props['aria-disabled'] === true || props['aria-disabled'] === 'true';

    return (
      <Section {...props} ref={ref} className={classes('s2g-download-section', className)}>
        {files.length > 0 && (
          <ul className="s2g-download-files">
            {files.map(({ label, bytes, children, ...link }) => (
              <li key={link.href}>
                <TextLink download {...link} aria-disabled={disabled || link['aria-disabled']}>
                  <strong>{label}</strong>
                  <span>{children}</span>
                  {bytes != null && <FileSize bytes={bytes} locale={locale} />}
                </TextLink>
              </li>
            ))}
          </ul>
        )}
        {commands.map((command) => (
          <CodeBlock
            key={command.label}
            defaultWrap
            {...command}
            aria-disabled={disabled || command['aria-disabled']}
          />
        ))}
      </Section>
    );
  },
);
