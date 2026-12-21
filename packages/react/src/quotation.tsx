import { forwardRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';

export type QuotationProps = Omit<ControlProps<'figure'>, 'children'> & {
  children: ReactNode;
  inline?: boolean;
  cite?: string;
  attribution?: ReactNode;
};

export const Quotation = forwardRef<HTMLElement, QuotationProps>(function Quotation(
  { children, inline, cite, attribution, className, ...props },
  ref,
) {
  const Root = inline ? 'span' : 'figure';
  const Quote = inline ? 'q' : 'blockquote';
  const Credit = inline ? 'span' : 'figcaption';

  return (
    <Root {...props} ref={ref} className={classes('s2g-quotation', className)}>
      <Quote cite={cite}>{children}</Quote>
      {attribution != null && attribution !== false && (
        <Credit>
          {inline && ' '}
          {attribution}
        </Credit>
      )}
    </Root>
  );
});
