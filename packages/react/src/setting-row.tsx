'use client';

import { cloneElement, forwardRef, type ReactElement, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';
import { normalizeFieldErrors, useFieldMessages, type FieldErrors } from './field-messages.js';
import { FocusArea } from './focus-area.js';

type SettingControl = Pick<ControlProps<'input'>, 'id' | 'aria-describedby' | 'aria-invalid'> & {
  error?: unknown;
};

export type SettingRowProps = Omit<ControlProps<'div'>, 'children'> & {
  label: ReactNode;
  description?: ReactNode;
  /**
   * Shown beside the label, in narrow rows below the text, and read with the control. May contain
   * a button. An empty string keeps its line free in narrow rows.
   */
  status?: ReactNode;
  /** Shown below the row. An empty string keeps its line free. */
  error?: FieldErrors;
  children: ReactElement<SettingControl>;
};

export const SettingRow = forwardRef<HTMLDivElement, SettingRowProps>(function SettingRow(
  { label, description, status, error, children, className, ...props },
  ref,
) {
  const control = children.props;
  const errors = normalizeFieldErrors(error);
  const shownByControl = [control.error].flat();
  const messages = useFieldMessages(
    control,
    description,
    errors.filter((message) => !shownByControl.includes(message)),
  );
  const id = control.id ?? messages.baseId;
  const statusId = status ? `${messages.baseId}-status` : undefined;
  const described = messages.attributes['aria-describedby'];

  return (
    <div {...props} ref={ref} className={classes('s2g-setting-row', className)}>
      <div className="s2g-setting-row-text">
        <label htmlFor={id}>{label}</label>
        {status === '' && <div className="s2g-setting-row-status" />}
        {statusId && (
          <FocusArea className="s2g-setting-row-status" id={statusId} home={id}>
            {status}
          </FocusArea>
        )}
        {messages.hint}
      </div>
      <div className="s2g-setting-row-control">
        {cloneElement(children, {
          id,
          'aria-describedby': [described, statusId].filter(Boolean).join(' ') || undefined,
          'aria-invalid': errors.length ? true : control['aria-invalid'],
        })}
      </div>
      {messages.error ?? (error === '' && <div className="s2g-form-field-error" />)}
    </div>
  );
});
