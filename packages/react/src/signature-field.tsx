'use client';

import {
  forwardRef,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import {
  connectSignaturePad,
  isSignatureEmpty,
  serializeSignature,
  signatureBounds,
  signaturePaths,
  signatureSize,
  type SignatureStroke,
  type SignatureValue,
} from '@slop2gether/theme/components/signature-field.mjs';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { useFieldMessages, type FieldErrors } from './field-messages.js';
import { useTexts } from './language.js';

export {
  emptySignature,
  isSignatureEmpty,
  parseSignature,
  serializeSignature,
  signaturePng,
  signatureSvg,
} from '@slop2gether/theme/components/signature-field.mjs';
export type {
  SignatureExport,
  SignaturePoint,
  SignatureStroke,
  SignatureValue,
} from '@slop2gether/theme/components/signature-field.mjs';

export const signatureFieldTexts = {
  method: 'How to sign',
  draw: 'Draw',
  type: 'Type',
  prompt: 'Sign here',
  name: 'Full name',
  undo: 'Undo',
  clear: 'Clear',
  restore: 'Restore',
  drawn: 'Drawn signature',
  empty: 'Not signed',
  undone: 'Last stroke removed',
  cleared: 'Signature cleared',
  restored: 'Signature restored',
  missing: 'Draw a signature or choose Type and enter your name.',
};

export type SignatureFieldLabels = typeof signatureFieldTexts;

export type SignatureFieldProps = Omit<
  ControlProps<'fieldset'>,
  'children' | 'defaultValue' | 'onChange'
> & {
  label: ReactNode;
  value: SignatureValue;
  onValueChange: (value: SignatureValue) => void;
  hint?: string;
  error?: FieldErrors;
  required?: boolean;
  readOnly?: boolean;
  labels?: Partial<SignatureFieldLabels>;
};

function Ink({ strokes }: { strokes: readonly SignatureStroke[] }) {
  return signaturePaths(strokes).map(({ d, width }, index) => (
    <path key={index} d={d} strokeWidth={width} />
  ));
}

const inkProps = {
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

function Pad({
  strokes,
  locked,
  copy,
  onStrokes,
}: {
  strokes: readonly SignatureStroke[];
  locked: boolean;
  copy: SignatureFieldLabels;
  onStrokes: (strokes: SignatureStroke[]) => void;
}) {
  const pad = useRef<SVGSVGElement>(null);
  const commit = useRef(onStrokes);
  useEffect(() => {
    commit.current = onStrokes;
  });
  useEffect(() => {
    if (!locked) return connectSignaturePad(pad.current!, (added) => commit.current(added));
  }, [locked]);

  return (
    <>
      <svg
        {...inkProps}
        ref={pad}
        viewBox={`0 0 ${signatureSize.width} ${signatureSize.height}`}
        role="img"
        aria-label={strokes.length ? copy.drawn : copy.empty}
      >
        <Ink strokes={strokes} />
        <g data-live="" />
      </svg>
      {!strokes.length && (
        <span data-prompt="" aria-hidden="true">
          {locked ? copy.empty : copy.prompt}
        </span>
      )}
    </>
  );
}

function Tools({
  value,
  change,
  copy,
  id,
  form,
  drawRef,
}: {
  value: SignatureValue;
  change: (value: SignatureValue) => void;
  copy: SignatureFieldLabels;
  id: string;
  form?: string;
  drawRef: RefObject<HTMLInputElement | null>;
}) {
  const group = useId();
  const { method, strokes } = value;
  const [cleared, setCleared] = useState<readonly SignatureStroke[]>();
  const [status, setStatus] = useState('');
  const restore = !strokes.length && !!cleared;
  if (strokes.length && cleared) setCleared(undefined);

  function replace(next: readonly SignatureStroke[], message: string) {
    change({ ...value, strokes: next });
    setStatus(message);
  }

  return (
    <>
      <div data-tools="">
        <div className="s2g-segmented-control" role="radiogroup" aria-label={copy.method}>
          {(['draw', 'type'] as const).map((option) => (
            <label key={option}>
              <input
                ref={option === 'draw' ? drawRef : undefined}
                id={option === 'draw' && method === 'draw' ? id : undefined}
                type="radio"
                name={group}
                form={form}
                checked={method === option}
                onChange={() => change({ ...value, method: option })}
              />
              {copy[option]}
            </label>
          ))}
        </div>
        <div data-history="" data-idle={method === 'type' ? '' : undefined}>
          <Button
            aria-disabled={!strokes.length}
            onClick={() => strokes.length && replace(strokes.slice(0, -1), copy.undone)}
          >
            {copy.undo}
          </Button>
          <Button
            aria-disabled={!strokes.length && !restore}
            onClick={() => {
              if (restore) return replace(cleared, copy.restored);
              if (!strokes.length) return;
              replace([], copy.cleared);
              setCleared(strokes);
            }}
          >
            <span data-swap="">
              <span data-idle={restore ? '' : undefined}>{copy.clear}</span>
              <span data-idle={restore ? undefined : ''}>{copy.restore}</span>
            </span>
          </Button>
        </div>
      </div>
      <span role="status" data-status="">
        {status}
      </span>
    </>
  );
}

export const SignatureField = forwardRef<HTMLFieldSetElement, SignatureFieldProps>(
  function SignatureField(
    {
      label,
      value,
      onValueChange,
      hint,
      error,
      required,
      readOnly = false,
      labels,
      id,
      name,
      form,
      disabled = false,
      className,
      ...props
    },
    ref,
  ) {
    const copy = useTexts('SignatureField', signatureFieldTexts, labels);
    const messages = useFieldMessages(props, hint, error);
    const { 'aria-describedby': description, 'aria-invalid': invalid } = messages.attributes;
    const control = id ?? messages.baseId;
    const draw = useRef<HTMLInputElement>(null);
    const text = useRef<HTMLInputElement>(null);
    const locked = readOnly || disabled;
    const typed = value.method === 'type';
    const missing = required && !locked && isSignatureEmpty(value) ? copy.missing : '';

    // Hidden inputs skip validation, so the visible control blocks the submission instead.
    useLayoutEffect(() => {
      draw.current?.setCustomValidity(typed ? '' : missing);
      text.current?.setCustomValidity(missing);
    }, [missing, typed, readOnly]);

    return (
      <fieldset
        {...props}
        ref={ref}
        form={form}
        disabled={disabled}
        aria-describedby={description}
        className={classes('s2g-form-group s2g-signature-field', className)}
      >
        <legend>{label}</legend>
        {messages.hint}
        {!readOnly && (
          <Tools
            value={value}
            change={onValueChange}
            copy={copy}
            id={control}
            form={form}
            drawRef={draw}
          />
        )}
        <div
          data-sheet=""
          data-locked={locked ? '' : undefined}
          data-invalid={invalid ? '' : undefined}
        >
          {typed ? (
            <input
              ref={text}
              id={control}
              className="s2g-text-field"
              type="text"
              form={form}
              aria-label={copy.name}
              aria-describedby={description}
              aria-invalid={invalid}
              autoComplete="name"
              spellCheck={false}
              placeholder={readOnly ? copy.empty : copy.name}
              required={required}
              readOnly={readOnly}
              value={value.name}
              onChange={(event) => onValueChange({ ...value, name: event.target.value })}
            />
          ) : (
            <Pad
              strokes={value.strokes}
              locked={locked}
              copy={copy}
              onStrokes={(added) =>
                onValueChange({ ...value, strokes: [...value.strokes, ...added] })
              }
            />
          )}
        </div>
        {name && (
          <input
            type="hidden"
            name={name}
            form={form}
            disabled={disabled}
            value={serializeSignature(value)}
          />
        )}
        {messages.error}
      </fieldset>
    );
  },
);

export type SignatureMarkProps = { value: SignatureValue; label: string; className?: string };

/** The signature alone, cropped to its ink and drawn in the surrounding text color. */
export function SignatureMark({ value, label, className }: SignatureMarkProps) {
  if (isSignatureEmpty(value)) return null;
  const name = classes('s2g-signature-mark', className);
  if (value.method === 'type') {
    return (
      <span className={name}>
        <bdi>{value.name.trim()}</bdi>
      </span>
    );
  }
  const { x, y, width, height } = signatureBounds(value.strokes);
  return (
    <svg
      {...inkProps}
      className={name}
      viewBox={`${x} ${y} ${width} ${height}`}
      role="img"
      aria-label={label}
    >
      <Ink strokes={value.strokes} />
    </svg>
  );
}
