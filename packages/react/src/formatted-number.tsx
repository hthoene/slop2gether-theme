import { forwardRef } from 'react';
import { formatNumber } from '@slop2gether/theme/components/formatted-number.mjs';
import { classes, type ControlProps } from './control.js';

export type FormattedNumberProps = Omit<ControlProps<'bdi'>, 'children'> & {
  value: number | bigint;
  locale?: string;
  options?: Intl.NumberFormatOptions;
};

export const FormattedNumber = forwardRef<HTMLElement, FormattedNumberProps>(
  function FormattedNumber({ value, locale, options, className, ...props }, ref) {
    return (
      <bdi
        lang={locale}
        dir="auto"
        {...props}
        ref={ref}
        className={classes('s2g-formatted-number', className)}
      >
        {formatNumber(value, locale, options)}
      </bdi>
    );
  },
);
