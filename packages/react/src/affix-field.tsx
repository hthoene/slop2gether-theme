import { forwardRef } from 'react';
import { TextField, type TextFieldProps } from './text-field.js';

export type AffixFieldProps = Omit<TextFieldProps, 'characterCount'> & {
  prefixText?: string;
  suffixText?: string;
};

export const AffixField = forwardRef<HTMLInputElement, AffixFieldProps>(function AffixField(
  { prefixText, suffixText, ...props },
  ref,
) {
  return (
    <div className="s2g-affix-field">
      {prefixText && <span aria-hidden="true">{prefixText}</span>}
      <TextField {...props} ref={ref} />
      {suffixText && <span aria-hidden="true">{suffixText}</span>}
    </div>
  );
});
