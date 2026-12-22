'use client';

import { forwardRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';
import { useTexts } from './language.js';

export const statusBarTexts = {
  status: 'Workspace status',
  zoomLabel: 'Zoom',
  zoomOutLabel: 'Zoom out',
  zoomInLabel: 'Zoom in',
};

export type StatusBarProps = Omit<ControlProps<'div'>, 'children'> & {
  documentStatus: ReactNode;
  activity?: ReactNode;
  selection?: ReactNode;
  zoom?: {
    value: string;
    label?: string;
    controls?: {
      onZoomOut?: () => void;
      onZoomIn?: () => void;
      zoomOutLabel?: string;
      zoomInLabel?: string;
    };
  };
};

function ZoomButton({
  label,
  action,
  plus,
}: {
  label: string;
  action?: () => void;
  plus?: boolean;
}) {
  return (
    <button type="button" aria-label={label} aria-disabled={!action} onClick={action}>
      <svg aria-hidden="true" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5">
        <path d={plus ? 'M2 8h12M8 2v12' : 'M2 8h12'} />
      </svg>
    </button>
  );
}

function Zoom({ value, label, controls }: NonNullable<StatusBarProps['zoom']>) {
  const texts = useTexts('StatusBar', statusBarTexts, {
    zoomLabel: label,
    zoomOutLabel: controls?.zoomOutLabel,
    zoomInLabel: controls?.zoomInLabel,
  });
  return (
    <div className="s2g-status-bar-zoom" role="group" aria-label={texts.zoomLabel}>
      {controls && <ZoomButton label={texts.zoomOutLabel} action={controls.onZoomOut} />}
      <output aria-label={texts.zoomLabel}>{value}</output>
      {controls && <ZoomButton label={texts.zoomInLabel} action={controls.onZoomIn} plus />}
    </div>
  );
}

export const StatusBar = forwardRef<HTMLDivElement, StatusBarProps>(function StatusBar(
  { documentStatus, activity, selection, zoom, className, ...props },
  ref,
) {
  const texts = useTexts('StatusBar', statusBarTexts);

  return (
    <div
      role="group"
      aria-label={texts.status}
      {...props}
      ref={ref}
      className={classes('s2g-status-bar', className)}
    >
      <div className="s2g-status-bar-document">
        <div role="status">{documentStatus}</div>
        <div>{activity}</div>
      </div>
      {(selection != null || zoom) && (
        <div className="s2g-status-bar-view">
          <div>{selection}</div>
          {zoom && <Zoom {...zoom} />}
        </div>
      )}
    </div>
  );
});
