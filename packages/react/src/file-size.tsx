'use client';

import { forwardRef } from 'react';
import { formatFileSize } from '@slop2gether/theme/components/file-size.mjs';
import { classes, type ControlProps } from './control.js';
import { useLocale, useTexts } from './language.js';

export const fileSizeTexts = {
  missingLabel: 'No data',
};

export type FileSizeProps = Omit<ControlProps<'bdi'>, 'children'> & {
  bytes: number | null | undefined;
  locale?: string;
  binary?: boolean;
  showBytes?: boolean;
  missingLabel?: string;
};

export const FileSize = forwardRef<HTMLElement, FileSizeProps>(function FileSize(
  { bytes, locale: ownLocale, binary, showBytes, missingLabel, className, ...props },
  ref,
) {
  const locale = useLocale(ownLocale);
  const texts = useTexts('FileSize', fileSizeTexts, { missingLabel });
  return (
    <bdi
      lang={locale}
      dir="auto"
      {...props}
      ref={ref}
      className={classes('s2g-file-size', className)}
    >
      {formatFileSize(bytes, locale, { binary, showBytes, missingLabel: texts.missingLabel })}
    </bdi>
  );
});
