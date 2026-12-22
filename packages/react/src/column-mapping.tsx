'use client';

import { forwardRef } from 'react';
import { classes, type ControlProps } from './control.js';
import { FormField } from './form-field.js';
import { Select } from './select.js';
import { useTexts } from './language.js';

export const columnMappingTexts = {
  placeholder: 'Choose a column',
};

export type ColumnMappingProps = Omit<ControlProps<'fieldset'>, 'children'> & {
  label: string;
  placeholder?: string;
  columns: readonly { value: string; label: string }[];
  fields: readonly {
    name: string;
    label: string;
    value: string;
    required?: boolean;
    hint?: string;
    error?: string;
  }[];
  onMappingChange: (name: string, value: string) => void;
};

export const ColumnMapping = forwardRef<HTMLFieldSetElement, ColumnMappingProps>(
  function ColumnMapping(
    { label, placeholder, columns, fields, onMappingChange, className, ...props },
    ref,
  ) {
    const texts = useTexts('ColumnMapping', columnMappingTexts, { placeholder });
    return (
      <fieldset {...props} className={classes('s2g-column-mapping', className)} ref={ref}>
        <legend>{label}</legend>
        {fields.map(({ name, label, value, required, hint, error }) => (
          <FormField key={name} label={label} hint={hint} error={error}>
            <Select
              name={name}
              required={required}
              value={value}
              ignoreAccents
              onChange={(event) => onMappingChange(name, event.currentTarget.value)}
            >
              <option value="">{texts.placeholder}</option>
              {columns.map((column) => (
                <option key={column.value} value={column.value}>
                  {column.label}
                </option>
              ))}
            </Select>
          </FormField>
        ))}
      </fieldset>
    );
  },
);
