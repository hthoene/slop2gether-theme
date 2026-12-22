'use client';

import {
  forwardRef,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { Button } from './button.js';
import { classes } from './control.js';
import { Dialog, type DialogProps } from './dialog.js';
import { useDialogViewport } from './dialog-viewport.js';
import { IconButton } from './icon-button.js';
import { useTexts } from './language.js';

export const bottomSheetTexts = {
  expandLabel: 'Expand',
  collapseLabel: 'Collapse',
  closeLabel: 'Close',
};

export type BottomSheetProps = Omit<
  DialogProps,
  'placement' | 'stickyHeader' | 'stickyActions' | 'aria-label' | 'aria-labelledby'
> & {
  heading: string;
  actions?: ReactNode;
  defaultExpanded?: boolean;
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  expandLabel?: string;
  collapseLabel?: string;
  closeLabel?: string;
};

function useSheetDrag(
  ref: RefObject<HTMLDialogElement | null>,
  expanded: boolean,
  setExpanded: (value: boolean) => void,
) {
  const drag = useRef<{ id: number; y: number; height: number } | null>(null);

  function reset() {
    drag.current = null;
    ref.current?.style.removeProperty('--_s2g-sheet-drag');
    ref.current?.removeAttribute('data-dragging');
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || drag.current) return;
    if ((event.target as Element).closest('button')) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id: event.pointerId, y: event.clientY, height: ref.current!.offsetHeight };
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (start?.id !== event.pointerId) return;
    const sheet = ref.current!;
    const height = start.height + start.y - event.clientY;
    sheet.setAttribute('data-dragging', '');
    sheet.style.setProperty('--_s2g-sheet-drag', Math.max(0, height) + 'px');
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (start?.id !== event.pointerId) return;
    const delta = event.clientY - start.y;
    reset();
    if (delta < -40) setExpanded(true);
    else if (expanded && delta > 40) setExpanded(false);
    else if (!expanded && delta > 80) ref.current?.requestClose();
  }

  function onLostPointerCapture(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id === event.pointerId) reset();
  }

  return { reset, handlers: { onPointerDown, onPointerMove, onPointerUp, onLostPointerCapture } };
}

function SheetControls({
  resizeLabel,
  closeLabel,
  onResize,
  onDismiss,
}: {
  resizeLabel: string;
  closeLabel: string;
  onResize: () => void;
  onDismiss: () => void;
}) {
  return (
    <>
      <Button onClick={onResize}>
        <span className="s2g-bottom-sheet-label">{resizeLabel}</span>
      </Button>
      <IconButton label={closeLabel} onClick={onDismiss}>
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M3 3l10 10M13 3L3 13" />
        </svg>
      </IconButton>
    </>
  );
}

export const BottomSheet = forwardRef<HTMLDialogElement, BottomSheetProps>(function BottomSheet(
  {
    heading,
    actions,
    defaultExpanded = false,
    expanded: controlled,
    onExpandedChange,
    expandLabel,
    collapseLabel,
    closeLabel,
    className,
    children,
    onClose,
    ...props
  },
  ref,
) {
  const texts = useTexts('BottomSheet', bottomSheetTexts, {
    expandLabel,
    collapseLabel,
    closeLabel,
  });
  const sheet = useRef<HTMLDialogElement>(null);
  useImperativeHandle(ref, () => sheet.current!, []);
  useDialogViewport(sheet);
  const title = useId();
  const [own, setOwn] = useState(defaultExpanded);
  const expanded = controlled ?? own;
  function setExpanded(next: boolean) {
    setOwn(next);
    onExpandedChange?.(next);
  }
  const drag = useSheetDrag(sheet, expanded, setExpanded);

  return (
    <Dialog
      {...props}
      ref={sheet}
      className={classes('s2g-bottom-sheet', className)}
      placement="bottom"
      aria-labelledby={title}
      data-expanded={expanded}
      onClose={(event) => {
        drag.reset();
        onClose?.(event);
      }}
    >
      <div className="s2g-bottom-sheet-header" {...drag.handlers}>
        <h2 className="s2g-dialog-title" id={title}>
          {heading}
        </h2>
        <SheetControls
          resizeLabel={expanded ? texts.collapseLabel : texts.expandLabel}
          closeLabel={texts.closeLabel}
          onResize={() => setExpanded(!expanded)}
          onDismiss={() => sheet.current?.requestClose()}
        />
      </div>
      <div className="s2g-dialog-body" tabIndex={0}>
        {children}
      </div>
      {actions && <div className="s2g-dialog-actions">{actions}</div>}
    </Dialog>
  );
});
