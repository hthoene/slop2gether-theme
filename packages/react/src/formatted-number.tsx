import { forwardRef } from 'react';
import {
  formatNumber,
  type FormattedNumberValue,
} from '@slop2gether/theme/components/formatted-number.mjs';
import { classes, type ControlProps } from './control.js';

export type FormattedNumberProps = Omit<ControlProps<'bdi'>, 'children'> & {
  value: FormattedNumberValue;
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
