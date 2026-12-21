import { forwardRef, useCallback, useId, useRef } from 'react';
import { formatFileSize } from '@slop2gether/theme/components/file-input.mjs';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { Notice } from './notice.js';
import { Progress } from './progress.js';

export type UploadItem = { id: string; name: string; size?: number } & (
  | { status: 'uploading'; progress?: number }
  | { status: 'paused'; progress?: number }
  | { status: 'failed'; error: string }
  | { status: 'queued' | 'canceled' | 'completed' }
);

const defaults = {
  queued: 'Queued',
  uploading: 'Uploading',
  paused: 'Paused',
  failed: 'Upload failed',
  canceled: 'Canceled',
  completed: 'Uploaded',
  pause: 'Pause',
  resume: 'Resume',
  cancel: 'Cancel',
  retry: 'Retry',
  remove: 'Remove',
  pauseAll: 'Pause all',
  resumeAll: 'Resume all',
  cancelAll: 'Cancel all',
  retryFailed: 'Retry failed uploads',
  clearCompleted: 'Clear completed uploads',
  clearCanceled: 'Clear canceled uploads',
};

export type UploadListProps = Omit<ControlProps<'ul'>, 'children' | 'onCancel' | 'onPause'> & {
  'aria-label': string;
  items: readonly UploadItem[];
  locale?: string;
  progressLabel?: string;
  formatProgress?: (completed: number, total: number) => string;
  onPause?: (id: string) => void;
  onResume?: (id: string) => void;
  onCancel: (id: string) => void;
  onRetry: (id: string) => void;
  onRemove?: (id: string) => void;
  onPauseAll?: (ids: string[]) => void;
  onResumeAll?: (ids: string[]) => void;
  onCancelAll?: (ids: string[]) => void;
  onRetryFailed?: (ids: string[]) => void;
  onClearCompleted?: (ids: string[]) => void;
  onClearCanceled?: (ids: string[]) => void;
  labels?: Partial<typeof defaults>;
};

type RowProps = Pick<
  UploadListProps,
  'locale' | 'onCancel' | 'onRetry' | 'onRemove' | 'onPause' | 'onResume'
> & {
  item: UploadItem;
  labels: typeof defaults;
};

type ActionProps = {
  filenameId: string;
  label: string;
  onClick: () => void;
};

function UploadAction({ filenameId, label, onClick }: ActionProps) {
  const id = useId();
  const action = useRef<HTMLButtonElement | null>(null);
  const actionRef = useCallback((button: HTMLButtonElement | null) => {
    const previous = action.current;
    if (!button && previous?.matches(':focus'))
      previous.parentElement?.focus({ preventScroll: true });
    action.current = button;
  }, []);
  return (
    <Button ref={actionRef} id={id} aria-labelledby={`${id} ${filenameId}`} onClick={onClick}>
      {label}
    </Button>
  );
}

function canCancel({ status }: UploadItem) {
  return status === 'queued' || status === 'uploading' || status === 'paused';
}

function useUploadRowRef() {
  const row = useRef<HTMLLIElement | null>(null);
  return useCallback((element: HTMLLIElement | null) => {
    const previous = row.current;
    if (!element && previous?.matches(':focus-within')) {
      const neighbor = previous.nextElementSibling ?? previous.previousElementSibling;
      if (neighbor instanceof HTMLLIElement && neighbor.hasAttribute('data-status'))
        neighbor.focus();
    }
    row.current = element;
  }, []);
}

function UploadRow({
  item,
  locale,
  onCancel,
  onRetry,
  onRemove,
  onPause,
  onResume,
  labels,
}: RowProps) {
  const rowRef = useUploadRowRef();
  const id = useId();
  const paused = item.status === 'paused';
  const started = item.status === 'uploading' || paused;
  const cancelable = canCancel(item);
  const toggle = paused ? onResume : onPause;
  const percent = started ? item.progress : undefined;
  const progress =
    percent === undefined || !Number.isFinite(percent)
      ? undefined
      : Math.min(100, Math.max(0, Math.floor(percent)));

  return (
    <li ref={rowRef} data-status={item.status} tabIndex={-1}>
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
        {started && (
          <div className="s2g-upload-progress">
            <Progress aria-labelledby={id} max={100} value={progress} />
            {progress !== undefined && <span aria-hidden="true">{progress}%</span>}
          </div>
        )}
      </div>
      {started && toggle && (
        <UploadAction
          filenameId={id}
          label={paused ? labels.resume : labels.pause}
          onClick={() => toggle(item.id)}
        />
      )}
      {item.status !== 'completed' && (
        <UploadAction
          filenameId={id}
          label={cancelable ? labels.cancel : labels.retry}
          onClick={() => (cancelable ? onCancel : onRetry)(item.id)}
        />
      )}
      {!cancelable && onRemove && (
        <UploadAction filenameId={id} label={labels.remove} onClick={() => onRemove(item.id)} />
      )}
    </li>
  );
}

export const UploadList = forwardRef<HTMLUListElement, UploadListProps>(function UploadList(
  {
    items,
    locale,
    progressLabel,
    formatProgress = (completed, total) =>
      `${completed.toLocaleString(locale)} of ${total.toLocaleString(locale)}`,
    onPause,
    onResume,
    onCancel,
    onRetry,
    onRemove,
    onPauseAll,
    onResumeAll,
    onCancelAll,
    onRetryFailed,
    onClearCompleted,
    onClearCanceled,
    labels,
    className,
    ...props
  },
  ref,
) {
  if (!items.length) return null;
  const text = { ...defaults, ...labels };
  const withStatus = (status: UploadItem['status']) =>
    items.filter((item) => item.status === status);
  const completed = progressLabel || onClearCompleted ? withStatus('completed') : [];

  function batchAction(matches: UploadItem[], label: string, onAction: (ids: string[]) => void) {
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
      {progressLabel && (
        <li role="presentation">
          <Progress
            label={progressLabel}
            value={completed.length}
            max={items.length}
            formatValue={formatProgress}
          />
        </li>
      )}
      {(onPauseAll ||
        onResumeAll ||
        onCancelAll ||
        onRetryFailed ||
        onClearCompleted ||
        onClearCanceled) && (
        <li role="presentation">
          {onPauseAll && batchAction(withStatus('uploading'), text.pauseAll, onPauseAll)}
          {onResumeAll && batchAction(withStatus('paused'), text.resumeAll, onResumeAll)}
          {onCancelAll && batchAction(items.filter(canCancel), text.cancelAll, onCancelAll)}
          {onRetryFailed && batchAction(withStatus('failed'), text.retryFailed, onRetryFailed)}
          {onClearCompleted && batchAction(completed, text.clearCompleted, onClearCompleted)}
          {onClearCanceled &&
            batchAction(withStatus('canceled'), text.clearCanceled, onClearCanceled)}
        </li>
      )}
      {items.map((item) => (
        <UploadRow
          key={item.id}
          item={item}
          locale={locale}
          labels={text}
          onPause={onPause}
          onResume={onResume}
          onCancel={onCancel}
          onRetry={onRetry}
          onRemove={onRemove}
        />
      ))}
    </ul>
  );
});
