import { forwardRef, useCallback, useId, useRef } from 'react';
import { formatFileSize } from '@slop2gether/theme/components/file-input.mjs';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { Notice } from './notice.js';
import { Progress } from './progress.js';

export type UploadItem = { id: string; name: string; size?: number } & (
  | { status: 'uploading'; progress?: number }
  | { status: 'failed'; error: string }
  | { status: 'canceled' | 'completed' }
);

const defaults = {
  uploading: 'Uploading',
  failed: 'Upload failed',
  canceled: 'Canceled',
  completed: 'Uploaded',
  cancel: 'Cancel',
  retry: 'Retry',
  retryFailed: 'Retry failed uploads',
  clearCompleted: 'Clear completed uploads',
};

export type UploadListProps = Omit<ControlProps<'ul'>, 'children' | 'onCancel'> & {
  'aria-label': string;
  items: readonly UploadItem[];
  locale?: string;
  onCancel: (id: string) => void;
  onRetry: (id: string) => void;
  onRetryFailed?: (ids: string[]) => void;
  onClearCompleted?: (ids: string[]) => void;
  labels?: Partial<typeof defaults>;
};

type RowProps = Pick<UploadListProps, 'locale' | 'onCancel' | 'onRetry'> & {
  item: UploadItem;
  labels: typeof defaults;
};

function UploadRow({ item, locale, onCancel, onRetry, labels }: RowProps) {
  const id = useId();
  const action = useRef<HTMLButtonElement | null>(null);
  const actionRef = useCallback((button: HTMLButtonElement | null) => {
    const previous = action.current;
    if (!button && previous?.matches(':focus'))
      previous.parentElement?.focus({ preventScroll: true });
    action.current = button;
  }, []);
  const uploading = item.status === 'uploading';
  const percent = uploading ? item.progress : undefined;
  const progress =
    percent === undefined || !Number.isFinite(percent)
      ? undefined
      : Math.min(100, Math.max(0, Math.floor(percent)));

  return (
    <li data-status={item.status} tabIndex={-1}>
      <div>
        <div role="status" aria-atomic="true">
          <bdi id={id}>{item.name}</bdi>
          {item.size !== undefined && item.size >= 0 && Number.isFinite(item.size) && (
            <bdi className="s2g-file-size" lang={locale}>
              {formatFileSize(item.size, locale)}
            </bdi>
          )}
          {item.status === 'failed' ? (
            <Notice variant="error" label={labels.failed}>
              {item.error}
            </Notice>
          ) : (
            <span>{labels[item.status]}</span>
          )}
        </div>
        {uploading && (
          <div className="s2g-upload-progress">
            <Progress aria-labelledby={id} max={100} value={progress} />
            {progress !== undefined && <span aria-hidden="true">{progress}%</span>}
          </div>
        )}
      </div>
      {item.status !== 'completed' && (
        <Button
          ref={actionRef}
          id={`${id}-action`}
          aria-labelledby={`${id}-action ${id}`}
          onClick={() => (uploading ? onCancel : onRetry)(item.id)}
        >
          {uploading ? labels.cancel : labels.retry}
        </Button>
      )}
    </li>
  );
}

export const UploadList = forwardRef<HTMLUListElement, UploadListProps>(function UploadList(
  {
    items,
    locale,
    onCancel,
    onRetry,
    onRetryFailed,
    onClearCompleted,
    labels,
    className,
    ...props
  },
  ref,
) {
  if (!items.length) return null;
  const text = { ...defaults, ...labels };

  function batchAction(
    status: 'failed' | 'completed',
    label: string,
    onAction: (ids: string[]) => void,
  ) {
    const matches = items.filter((item) => item.status === status);
    return (
      <Button
        aria-disabled={matches.length === 0}
        onClick={() => {
          if (matches.length) onAction(matches.map((item) => item.id));
        }}
      >
        {label} ({matches.length})
      </Button>
    );
  }

  return (
    <ul role="list" {...props} className={classes('s2g-upload-list', className)} ref={ref}>
      {(onRetryFailed || onClearCompleted) && (
        <li role="presentation">
          {onRetryFailed && batchAction('failed', text.retryFailed, onRetryFailed)}
          {onClearCompleted && batchAction('completed', text.clearCompleted, onClearCompleted)}
        </li>
      )}
      {items.map((item) => (
        <UploadRow
          key={item.id}
          item={item}
          locale={locale}
          labels={text}
          onCancel={onCancel}
          onRetry={onRetry}
        />
      ))}
    </ul>
  );
});
