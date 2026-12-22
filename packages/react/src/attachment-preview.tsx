'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { classes, type ControlProps } from './control.js';
import { Dialog } from './dialog.js';
import { FileSize } from './file-size.js';
import { IconButton } from './icon-button.js';
import { useLocale, useTexts } from './language.js';

export const attachmentPreviewTexts = {
  previewLabel: (image: File) => `Preview ${image.name}`,
  closeLabel: 'Close preview',
};

export type AttachmentPreviewProps = Omit<ControlProps<'div'>, 'children'> & {
  file: File;
  locale?: string;
  previewLabel?: (file: File) => string;
  closeLabel?: string;
  disabled?: boolean;
};

function usePreview(file: File) {
  const [preview, setPreview] = useState<{ file: File; url: string }>();

  useEffect(() => {
    setPreview(undefined);
    if (
      !/^image\/(png|apng|jpeg|webp|gif|avif|bmp)$/.test(file.type) ||
      typeof createImageBitmap !== 'function'
    )
      return;
    let disposed = false;
    let url: string | undefined;

    async function render() {
      const bitmap = await createImageBitmap(file);
      try {
        if (disposed) return;
        // Keep only a still frame and never expose the original file as a navigable URL.
        const canvas = document.createElement('canvas');
        const ratio = Math.min(1, 1920 / Math.max(bitmap.width, bitmap.height));
        canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
        canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
        const context = canvas.getContext('2d');
        if (!context) return;
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => {
          if (disposed || !blob) return;
          url = URL.createObjectURL(blob);
          setPreview({ file, url });
        });
      } finally {
        bitmap.close();
      }
    }

    render().catch(() => {
      if (!disposed) setPreview(undefined);
    });
    return () => {
      disposed = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [file]);

  return preview?.file === file ? preview.url : undefined;
}

export function AttachmentPreview({
  file,
  locale: ownLocale,
  previewLabel,
  closeLabel,
  disabled,
  className,
  ...props
}: AttachmentPreviewProps) {
  const locale = useLocale(ownLocale);
  const texts = useTexts('AttachmentPreview', attachmentPreviewTexts, { previewLabel, closeLabel });
  const url = usePreview(file);
  const dialog = useRef<HTMLDialogElement>(null);
  const sizeId = useId();
  const details = (
    <span>
      <bdi>{file.name}</bdi>
      <FileSize id={sizeId} bytes={file.size} locale={locale} />
    </span>
  );

  return (
    <div {...props} className={classes('s2g-attachment-preview', className)}>
      {url ? (
        <>
          <button
            type="button"
            disabled={disabled}
            aria-label={texts.previewLabel(file)}
            aria-describedby={sizeId}
            aria-haspopup="dialog"
            onClick={(event) => {
              event.currentTarget.focus({ preventScroll: true });
              dialog.current?.showModal();
            }}
          >
            <img src={url} alt="" />
            {details}
          </button>
          <Dialog
            ref={dialog}
            aria-label={file.name}
            onKeyDown={(event) => {
              if (event.key === 'Escape') event.stopPropagation();
            }}
          >
            <div>
              <strong>
                <bdi>{file.name}</bdi>
              </strong>
              <IconButton label={texts.closeLabel} onClick={() => dialog.current?.close()}>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </IconButton>
            </div>
            <img src={url} alt={file.name} />
          </Dialog>
        </>
      ) : (
        <div>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          >
            <path d="M5 2h9l5 5v15H5z M14 2v5h5 M8 12h8 M8 16h6" />
          </svg>
          {details}
        </div>
      )}
    </div>
  );
}
