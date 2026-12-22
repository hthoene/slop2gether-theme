'use client';

import { cloneElement, forwardRef, type ReactElement, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';
import { useFieldMessages } from './field-messages.js';

type SettingControl = Pick<ControlProps<'input'>, 'id' | 'aria-describedby' | 'aria-invalid'>;

export type SettingRowProps = Omit<ControlProps<'div'>, 'children'> & {
  label: ReactNode;
  description?: string;
  children: ReactElement<SettingControl>;
};

export const SettingRow = forwardRef<HTMLDivElement, SettingRowProps>(function SettingRow(
  { label, description, children, className, ...props },
  ref,
) {
  const messages = useFieldMessages(children.props, description);
  const id = children.props.id ?? messages.baseId;

  return (
    <div {...props} ref={ref} className={classes('s2g-setting-row', className)}>
      <div className="s2g-setting-row-text">
        <label htmlFor={id}>{label}</label>
        {messages.hint}
      </div>
      <div className="s2g-setting-row-control">
        {cloneElement(children, { id, ...messages.attributes })}
      </div>
    </div>
  );
});
