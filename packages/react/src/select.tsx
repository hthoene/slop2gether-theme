import { forwardRef, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { connectSelect } from '@slop2gether/theme/components/select.mjs';
import { classes, type ControlProps } from './control.js';

export type SelectProps = ControlProps<'select'>;

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { className, ...props },
  ref,
) {
  const select = useRef<HTMLSelectElement>(null);
  const picker = useRef<ReturnType<typeof connectSelect> | null>(null);
  useImperativeHandle(ref, () => select.current!, []);
  useLayoutEffect(() => {
    const connection = connectSelect(select.current!);
    picker.current = connection;
    return connection.disconnect;
  }, []);
  useLayoutEffect(() => picker.current?.update());

  return <select {...props} ref={select} className={classes('s2g-select', className)} />;
});
