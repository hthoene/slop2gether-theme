'use client';

import { forwardRef, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { connectSelect } from '@slop2gether/theme/components/select.mjs';
import { classes, type ControlProps } from './control.js';

export type SelectProps = ControlProps<'select'> & { readOnly?: boolean; ignoreAccents?: boolean };

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { className, readOnly, ignoreAccents = false, ...props },
  ref,
) {
  const select = useRef<HTMLSelectElement>(null);
  const picker = useRef<ReturnType<typeof connectSelect> | null>(null);
  useImperativeHandle(ref, () => select.current!, []);
  useLayoutEffect(() => {
    const connection = connectSelect(select.current!, { ignoreAccents });
    picker.current = connection;
    return connection.disconnect;
  }, [ignoreAccents]);
  useLayoutEffect(() => picker.current?.update());

  const single = !props.multiple && (props.size ?? 0) <= 1;
  return (
    <select
      {...props}
      ref={select}
      aria-readonly={single && readOnly !== undefined ? readOnly : props['aria-readonly']}
      className={classes('s2g-select', className)}
    />
  );
});
