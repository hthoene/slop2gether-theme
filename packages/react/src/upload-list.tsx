import {
  forwardRef,
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from 'react';
import { formatFileSize } from '@slop2gether/theme/components/file-size.mjs';
import { createHighlightMatcher } from '@slop2gether/theme/components/highlight.mjs';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { CopyButton } from './copy-button.js';
import { FileSize } from './file-size.js';
import { FormField } from './form-field.js';
import { Highlight } from './highlight.js';
import { Notice } from './notice.js';
import { Progress } from './progress.js';
import { SearchField } from './search-field.js';
import { useLocale, useNumbers, useTexts } from './language.js';

export type UploadItem = { id: string; name: string; size?: number } & (
  | { status: 'uploading'; progress?: number }
  | { status: 'paused'; progress?: number }
  | { status: 'failed'; error: string }
  | { status: 'queued' | 'canceled' | 'completed' }
);

export const uploadListTexts = {
  queued: 'Queued',
  uploading: 'Uploading',
  paused: 'Paused',
  failed: 'Upload failed',
  canceled: 'Canceled',
  completed: 'Uploaded',
  completedSize: 'Size of completed files',
  totalSize: 'Total size',
  unknownSize: 'Unknown',
  pause: 'Pause',
  resume: 'Resume',
  cancel: 'Cancel',
  retry: 'Retry',
  remove: 'Remove',
  undoRemoval: 'Undo removal',
  pauseAll: 'Pause all',
  resumeAll: 'Resume all',
  cancelAll: 'Cancel all',
  retryFailed: 'Retry failed uploads',
  copySuccess: 'Names copied',
  copyError: 'Copy failed. Copy the file names manually.',
  clearCompleted: 'Clear completed uploads',
  clearCanceled: 'Clear canceled uploads',
  formatByteProgress: (uploaded: string, total: string) => `${uploaded} of ${total}`,
  formatCount: (completed: string, total: string) => `${completed} of ${total}`,
};

export type UploadListProps = Omit<ControlProps<'ul'>, 'children' | 'onCancel' | 'onPause'> & {
  'aria-label': string;
  items: readonly UploadItem[];
  locale?: string;
  binary?: boolean;
  progressLabel?: string;
  byteProgressLabel?: string;
  formatByteProgress?: (uploaded: string, total: string) => string;
  firstErrorLabel?: string;
  failedOnlyLabel?: string;
  copyFailedNamesLabel?: string;
  largestFirstLabel?: string;
  searchLabel?: string;
  ignoreAccents?: boolean;
  clearLabel?: string;
  formatResults?: (count: number) => string;
  showSizeSummary?: boolean;
  showUnknownSizes?: boolean;
  formatProgress?: (completed: number, total: number) => string;
  onPause?: (id: string) => void;
  onResume?: (id: string) => void;
  onCancel: (id: string) => void;
  onRetry: (id: string) => void;
  onRemove?: (id: string) => void;
  onUndoRemoval?: () => void;
  onPauseAll?: (ids: string[]) => void;
  onResumeAll?: (ids: string[]) => void;
  onCancelAll?: (ids: string[]) => void;
  onRetryFailed?: (ids: string[]) => void;
  onClearCompleted?: (ids: string[]) => void;
  onClearCanceled?: (ids: string[]) => void;
  labels?: Partial<typeof uploadListTexts>;
};

type RowProps = Pick<
  UploadListProps,
  | 'locale'
  | 'binary'
  | 'showUnknownSizes'
  | 'ignoreAccents'
  | 'onCancel'
  | 'onRetry'
  | 'onRemove'
  | 'onPause'
  | 'onResume'
> & {
  item: UploadItem;
  locked: boolean;
  term: string;
  activeFilter?: RefObject<HTMLButtonElement | null>;
  search: RefObject<HTMLInputElement | null>;
  labels: typeof uploadListTexts;
};

type ActionProps = {
  filenameId: string;
  locked: boolean;
  label: string;
  onClick: () => void;
};

function UploadAction({ filenameId, locked, label, onClick }: ActionProps) {
  const id = useId();
  const action = useRef<HTMLButtonElement | null>(null);
  const actionRef = useCallback((button: HTMLButtonElement | null) => {
    const previous = action.current;
    if (!button && previous?.matches(':focus'))
      previous.parentElement?.focus({ preventScroll: true });
    action.current = button;
  }, []);
  return (
    <Button
      ref={actionRef}
      id={id}
      aria-labelledby={`${id} ${filenameId}`}
      aria-disabled={locked}
      onClick={onClick}
    >
      {label}
    </Button>
  );
}

function byteSize({ size }: UploadItem) {
  return size !== undefined && size >= 0 && Number.isSafeInteger(size) ? size : undefined;
}

function sumSizes(items: readonly UploadItem[], uploadedOnly = false) {
  let total = 0;
  for (const item of items) {
    const { status } = item;
    const size = byteSize(item);
    if (size === undefined) return undefined;
    if (!uploadedOnly || status === 'completed') {
      total += size;
    } else if (status === 'uploading' || status === 'paused') {
      const percent = item.progress;
      if (percent === undefined || !Number.isFinite(percent) || percent < 0 || percent > 100)
        return undefined;
      total += percent === 100 ? size : Math.floor((size * percent) / 100);
    }
  }
  return Number.isSafeInteger(total) ? total : undefined;
}

function canCancel({ status }: UploadItem) {
  return status === 'queued' || status === 'uploading' || status === 'paused';
}

function useUploadRowRef(activeFilter: RowProps['activeFilter'], search: RowProps['search']) {
  const row = useRef<HTMLLIElement | null>(null);
  return useCallback(
    (element: HTMLLIElement | null) => {
      const previous = row.current;
      if (!element && previous?.matches(':focus-within')) {
        const neighbor = previous.nextElementSibling ?? previous.previousElementSibling;
        if (activeFilter && !neighbor?.matches('[data-status="failed"]')) {
          // React may restore focus to the reused Retry button during the commit.
          queueMicrotask(() => activeFilter.current?.focus());
        } else if (neighbor instanceof HTMLLIElement && neighbor.hasAttribute('data-status'))
          neighbor.focus();
        else search.current?.focus();
      }
      row.current = element;
    },
    [activeFilter, search],
  );
}

function UploadRow({
  item,
  locked,
  term,
  ignoreAccents,
  activeFilter,
  search,
  locale,
  binary,
  showUnknownSizes,
  onCancel,
  onRetry,
  onRemove,
  onPause,
  onResume,
  labels,
}: RowProps) {
  const { percent: format } = useNumbers(locale);
  const rowRef = useUploadRowRef(activeFilter, search);
  const id = useId();
  const errorId = item.status === 'failed' ? `${id}-error` : undefined;
  const size = byteSize(item);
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
    <li
      ref={rowRef}
      data-status={item.status}
      tabIndex={-1}
      aria-labelledby={errorId ? id : undefined}
      aria-describedby={errorId}
    >
      <div>
        <div role="status" aria-atomic="true">
          <bdi id={id}>
            {term ? (
              <Highlight query={term} ignoreAccents={ignoreAccents}>
                {item.name}
              </Highlight>
            ) : (
              item.name
            )}
          </bdi>
          {(size !== undefined || showUnknownSizes) && (
            <FileSize
              bytes={size}
              locale={locale}
              binary={binary}
              missingLabel={labels.unknownSize}
            />
          )}
          {item.status === 'failed' ? (
            <Notice id={errorId} variant="error" label={labels.failed}>
              {item.error}
            </Notice>
          ) : (
            <span>{labels[item.status]}</span>
          )}
        </div>
        {started && (
          <div className="s2g-upload-progress">
            <Progress aria-labelledby={id} max={100} value={progress} />
            {progress !== undefined && <span aria-hidden="true">{format(progress)}</span>}
          </div>
        )}
      </div>
      {started && toggle && (
        <UploadAction
          filenameId={id}
          locked={locked}
          label={paused ? labels.resume : labels.pause}
          onClick={() => toggle(item.id)}
        />
      )}
      {item.status !== 'completed' && (
        <UploadAction
          filenameId={id}
          locked={locked}
          label={cancelable ? labels.cancel : labels.retry}
          onClick={() => (cancelable ? onCancel : onRetry)(item.id)}
        />
      )}
      {!cancelable && onRemove && (
        <UploadAction
          filenameId={id}
          locked={locked}
          label={labels.remove}
          onClick={() => onRemove(item.id)}
        />
      )}
    </li>
  );
}

function useUndoFocus(
  items: readonly UploadItem[],
  visible: readonly UploadItem[],
  onUndoRemoval: UploadListProps['onUndoRemoval'],
  reveal: (item: UploadItem) => void,
) {
  const pending = useRef<{ list: HTMLUListElement; ids: Set<string> } | null>(null);
  useLayoutEffect(() => {
    const before = pending.current;
    if (!before || onUndoRemoval) return;
    const restored = items.find((item) => !before.ids.has(item.id));
    if (restored) {
      const index = visible.indexOf(restored);
      if (index < 0) {
        reveal(restored);
        return;
      }
      before.list.querySelectorAll<HTMLLIElement>(':scope > li[data-status]')[index]?.focus();
    }
    pending.current = null;
  }, [items, visible, onUndoRemoval, reveal]);

  return (button: HTMLButtonElement) => {
    const list = button.closest('ul');
    if (list) pending.current = { list, ids: new Set(items.map((item) => item.id)) };
  };
}

export const UploadList = forwardRef<HTMLUListElement, UploadListProps>(function UploadList(
  {
    items,
    locale: ownLocale,
    binary,
    progressLabel,
    byteProgressLabel,
    formatByteProgress,
    firstErrorLabel,
    failedOnlyLabel,
    copyFailedNamesLabel,
    largestFirstLabel,
    searchLabel,
    ignoreAccents,
    clearLabel,
    formatResults,
    showSizeSummary,
    showUnknownSizes,
    formatProgress,
    onPause,
    onResume,
    onCancel,
    onRetry,
    onRemove,
    onUndoRemoval,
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
  const text = useTexts('UploadList', uploadListTexts, { ...labels, formatByteProgress });
  const locale = useLocale(ownLocale);
  const { number } = useNumbers(locale ?? 'en');
  const [largestFirst, setLargestFirst] = useState(false);
  const showSort = !!largestFirstLabel?.trim();
  if (largestFirst && !showSort) setLargestFirst(false);
  const ordered = largestFirst
    ? [...items].sort((a, b) => (byteSize(b) ?? -1) - (byteSize(a) ?? -1))
    : items;

  const [query, setQuery] = useState('');
  const search = useRef<HTMLInputElement>(null);
  const showSearch = !!searchLabel?.trim();
  const term = showSearch ? query.trim() : '';
  const matcher = term && createHighlightMatcher(term, { ignoreAccents });
  const matches = matcher ? ordered.filter((item) => matcher.test(item.name)) : ordered;

  const [failedOnly, setFailedOnly] = useState(false);
  const filter = useRef<HTMLButtonElement>(null);
  const showFilter = !!failedOnlyLabel?.trim();
  const showCopy = !!copyFailedNamesLabel?.trim();
  const failed =
    showFilter || showCopy || firstErrorLabel || onRetryFailed
      ? matches.filter((item) => item.status === 'failed')
      : [];
  if (failedOnly && (!showFilter || !items.some((item) => item.status === 'failed')))
    setFailedOnly(false);
  const visible = failedOnly ? failed : matches;
  const emptyUndo = useRef<HTMLButtonElement>(null);
  const rememberRows = useUndoFocus(ordered, visible, onUndoRemoval, (restored) => {
    if (!matches.includes(restored)) setQuery('');
    if (restored.status !== 'failed') setFailedOnly(false);
  });
  if (!items.length && !onUndoRemoval) return null;

  const locked = props['aria-disabled'] === true || props['aria-disabled'] === 'true';
  const withStatus = (status: UploadItem['status']) =>
    visible.filter((item) => item.status === status);
  const completed =
    progressLabel || showSizeSummary ? items.filter((item) => item.status === 'completed') : [];
  const showFirstError = !!firstErrorLabel?.trim() && failed.length > 0;

  const undo = onUndoRemoval && (
    <Button
      ref={items.length ? undefined : emptyUndo}
      aria-disabled={locked}
      onClick={(event) => {
        rememberRows(event.currentTarget);
        onUndoRemoval();
      }}
    >
      {text.undoRemoval}
    </Button>
  );
  const listProps = { ...props, className: classes('s2g-upload-list', className) };
  if (!items.length) {
    return (
      <ul role="list" {...listProps} ref={ref}>
        <li role="presentation">{undo}</li>
      </ul>
    );
  }

  function removal<T>(handler: (selection: T) => void) {
    return (selection: T) => {
      handler(selection);
      queueMicrotask(() => emptyUndo.current?.focus());
    };
  }

  const byteLabel = byteProgressLabel?.trim();
  const totalSize = byteLabel || showSizeSummary ? sumSizes(items) : undefined;
  const formatSize = (bytes: number) => formatFileSize(bytes, locale, { binary });

  function sizeReading(label: string, bytes: number | undefined) {
    return (
      <div>
        {label}{' '}
        <strong>
          {bytes === undefined ? (
            text.unknownSize
          ) : (
            <FileSize bytes={bytes} locale={locale} binary={binary} />
          )}
        </strong>
      </div>
    );
  }

  function batchAction(matches: UploadItem[], label: string, onAction: (ids: string[]) => void) {
    return (
      <Button
        aria-disabled={locked || matches.length === 0}
        onClick={() => {
          if (matches.length) onAction(matches.map((item) => item.id));
        }}
      >
        {label} ({matches.length})
      </Button>
    );
  }

  return (
    <ul role="list" {...listProps} ref={ref}>
      {(progressLabel || byteLabel || showSizeSummary) && (
        <li role="presentation">
          {progressLabel && (
            <Progress
              label={progressLabel}
              value={completed.length}
              max={items.length}
              formatValue={
                formatProgress ?? ((value, max) => text.formatCount(number(value), number(max)))
              }
            />
          )}
          {byteLabel && (
            <Progress
              label={byteLabel}
              value={totalSize ? sumSizes(items, true) : undefined}
              max={totalSize || undefined}
              formatValue={(value, max) =>
                text.formatByteProgress(formatSize(value), formatSize(max))
              }
              indeterminateLabel={text.unknownSize}
            />
          )}
          {showSizeSummary && (
            <div className="s2g-upload-sizes" role="status" aria-atomic="true">
              {sizeReading(text.completedSize, sumSizes(completed))}
              {sizeReading(text.totalSize, totalSize)}
            </div>
          )}
        </li>
      )}
      {showSearch && (
        <li role="presentation">
          <FormField label={searchLabel} aria-disabled={false}>
            <SearchField
              ref={search}
              value={query}
              onChange={(event) => setQuery(event.currentTarget.value)}
              clearLabel={clearLabel}
              resultCount={visible.length}
              formatResults={formatResults}
            />
          </FormField>
        </li>
      )}
      {(showSort ||
        showFilter ||
        showCopy ||
        showFirstError ||
        onPauseAll ||
        onResumeAll ||
        onCancelAll ||
        onRetryFailed ||
        onClearCompleted ||
        onClearCanceled ||
        undo) && (
        <li role="presentation">
          {showSort && (
            <Button
              aria-disabled={false}
              aria-pressed={largestFirst}
              variant={largestFirst ? 'primary' : 'secondary'}
              onClick={() => setLargestFirst(!largestFirst)}
            >
              {largestFirstLabel}
            </Button>
          )}
          {showFilter && (
            <Button
              ref={filter}
              aria-pressed={failedOnly}
              aria-disabled={!failedOnly && !failed.length}
              variant={failedOnly ? 'primary' : 'secondary'}
              onClick={() => {
                if (failedOnly || failed.length) setFailedOnly(!failedOnly);
              }}
            >
              {failedOnlyLabel} ({number(failed.length)})
            </Button>
          )}
          {onPauseAll && batchAction(withStatus('uploading'), text.pauseAll, onPauseAll)}
          {onResumeAll && batchAction(withStatus('paused'), text.resumeAll, onResumeAll)}
          {onCancelAll && batchAction(visible.filter(canCancel), text.cancelAll, onCancelAll)}
          {onRetryFailed && batchAction(failed, text.retryFailed, onRetryFailed)}
          {onClearCompleted &&
            batchAction(withStatus('completed'), text.clearCompleted, removal(onClearCompleted))}
          {onClearCanceled &&
            batchAction(withStatus('canceled'), text.clearCanceled, removal(onClearCanceled))}
          {showFirstError && (
            <Button
              aria-disabled={false}
              onClick={(event) =>
                event.currentTarget
                  .closest('ul')
                  ?.querySelector<HTMLLIElement>(':scope > li[data-status="failed"]')
                  ?.focus()
              }
            >
              {firstErrorLabel}
            </Button>
          )}
          {undo}
          {showCopy && (
            <CopyButton
              text={failed.map((item) => item.name).join('\n')}
              successMessage={text.copySuccess}
              errorMessage={text.copyError}
              aria-disabled={!failed.length}
              onClick={(event) => {
                if (!failed.length) event.preventDefault();
              }}
            >
              {copyFailedNamesLabel} ({number(failed.length)})
            </CopyButton>
          )}
        </li>
      )}
      {visible.map((item) => (
        <UploadRow
          key={item.id}
          item={item}
          locked={locked}
          term={term}
          ignoreAccents={ignoreAccents}
          activeFilter={failedOnly ? filter : undefined}
          search={search}
          locale={locale}
          binary={binary}
          showUnknownSizes={showUnknownSizes}
          labels={text}
          onPause={onPause}
          onResume={onResume}
          onCancel={onCancel}
          onRetry={onRetry}
          onRemove={onRemove && removal(onRemove)}
        />
      ))}
    </ul>
  );
});
