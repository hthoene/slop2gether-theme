'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import {
  getFieldFormat,
  type FieldFormat,
  type FieldKind,
} from '@slop2gether/theme/components/field-format.mjs';
import { connectFieldFormat } from '@slop2gether/theme/components/formatted-field.mjs';
import {
  connectNumberFormat,
  numberFieldTexts,
  numberKeyboard,
} from '@slop2gether/theme/components/number-field.mjs';
import type { ControlProps } from './control.js';
import { useLocale, useNotation, useTexts } from './language.js';

type InputRef = { readonly current: HTMLInputElement | null };
type InputProps = ControlProps<'input'>;

const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** The given notation, else the one from the nearest LanguageProvider or its locale. */
export function useFieldFormat(kind: FieldKind, lang?: string, format?: string) {
  const locale = useLocale(lang);
  const notation = useNotation();
  const provided = kind === 'date' ? notation.dateFormat : notation.timeFormat;
  return getFieldFormat(kind, { locale, format: format ?? provided });
}

/** Attributes and default changes carry plain values. This keeps the visible text in step. */
export function useFormattedInput(input: InputRef, format: FieldFormat, props: InputProps) {
  const { form, placeholder, defaultValue } = props;
  const initial = useRef(defaultValue);
  useClientLayoutEffect(() => {
    // The server may know other language data than the browser that reads the entry.
    if (placeholder === undefined) input.current!.placeholder = format.placeholder!;
    return connectFieldFormat(input.current!, format);
  }, [input, format, form, placeholder]);
  useClientLayoutEffect(() => {
    const field = input.current!;
    if (initial.current === defaultValue) return;
    if (field.value === String(initial.current ?? '')) field.value = String(defaultValue ?? '');
    initial.current = defaultValue;
  }, [input, defaultValue]);
}

/** Reads numbers in the language of the page instead of the browser once the locale is known. */
export function useNumberFormat(input: InputRef, enabled: boolean, props: InputProps) {
  const { form, min, max, step, inputMode } = props;
  const locale = useLocale(props.lang);
  const { invalidFormat } = useTexts('NumberField', numberFieldTexts);
  const message = useRef(invalidFormat);
  const validate = useRef<() => void>(undefined);
  const notation = (props as Record<string, unknown>)['data-s2g-number-format'];
  const format =
    enabled && locale
      ? getFieldFormat('number', { locale, format: notation as string | undefined })
      : undefined;
  const mounted = useRef(false);
  useClientLayoutEffect(() => {
    const field = input.current!;
    // Before hydration, only the visitor or a reload can have changed the text from the server.
    const typed = !mounted.current && field.value !== field.defaultValue;
    mounted.current = true;
    if (!format) return;
    const connection = connectNumberFormat(
      field,
      format,
      (example) => message.current(example),
      typed,
    );
    validate.current = connection.validate;
    return () => {
      validate.current = undefined;
      connection.disconnect();
    };
  }, [input, format, form]);
  useClientLayoutEffect(() => {
    message.current = invalidFormat;
    validate.current?.();
  });

  if (!format) return;
  return {
    type: 'text',
    role: 'spinbutton',
    inputMode: inputMode ?? numberKeyboard({ min, step }),
    'aria-valuemin': min === undefined ? undefined : Number(min),
    'aria-valuemax': max === undefined ? undefined : Number(max),
  } satisfies InputProps;
}
