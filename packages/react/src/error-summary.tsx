'use client';

import { forwardRef, useId, type MouseEvent } from 'react';
import { classes, lockedLinkProps, type ControlProps } from './control.js';
import { normalizeFieldErrors, type FieldErrors } from './field-messages.js';

export type FieldError = { fieldId: string; fieldLabel?: string; message: FieldErrors };

export type ErrorSummaryProps = Omit<ControlProps<'div'>, 'children' | 'aria-labelledby'> & {
  heading: string;
  headingAs?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  errors: readonly FieldError[];
};

function groupErrors(errors: readonly FieldError[]) {
  const fields = new Map<string, { label?: string; messages: string[] }>();
  for (const { fieldId, fieldLabel, message } of errors) {
    const messages = normalizeFieldErrors(message);
    if (!messages.length) continue;
    const field = fields.get(fieldId);
    const label = fieldLabel?.trim() || undefined;
    if (field) {
      field.label ??= label;
      field.messages.push(...messages);
    } else {
      fields.set(fieldId, { label, messages });
    }
  }
  return Array.from(fields);
}

function linkContent(messages: string[], label?: string) {
  if (messages.length === 1) {
    return label ? (
      <span>
        <bdi>{label}</bdi> — <bdi>{messages[0]}</bdi>
      </span>
    ) : (
      messages[0]
    );
  }
  return (
    <div>
      {label && <bdi>{label}</bdi>}
      <ul>
        {messages.map((message, index) => (
          <li key={index}>
            <bdi>{message}</bdi>
          </li>
        ))}
      </ul>
    </div>
  );
}

function focusField(event: MouseEvent<HTMLAnchorElement>, fieldId: string) {
  if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.defaultPrevented) {
    return;
  }
  const field = event.currentTarget.ownerDocument.getElementById(fieldId);
  if (field) {
    event.preventDefault();
    let section = field.closest('details');
    while (section) {
      if (!section.open && !section.querySelector(':scope > summary')?.contains(field)) {
        section.open = true;
      }
      section = section.parentElement?.closest('details') ?? null;
    }
    if (
      field.closest('[role="tabpanel"][hidden], .s2g-resizable-panels > [role="group"][hidden]')
    ) {
      field.dispatchEvent(new Event('s2g:reveal-field', { bubbles: true }));
    } else {
      field.focus();
    }
  }
}

export const ErrorSummary = forwardRef<HTMLDivElement, ErrorSummaryProps>(function ErrorSummary(
  { heading, headingAs, errors, className, ...props },
  ref,
) {
  const headingId = useId();
  const fields = groupErrors(errors);
  if (!fields.length) return null;
  const Heading = headingAs ?? 'strong';
  const locked = lockedLinkProps({ 'aria-disabled': props['aria-disabled'] });

  return (
    <div
      role="region"
      tabIndex={-1}
      {...props}
      ref={ref}
      aria-labelledby={headingId}
      className={classes('s2g-error-summary', className)}
    >
      <Heading id={headingId}>{heading}</Heading>
      <ul>
        {fields.map(([fieldId, { label, messages }]) => (
          <li key={fieldId}>
            <a
              href={`#${encodeURIComponent(fieldId)}`}
              aria-disabled={props['aria-disabled']}
              onClick={locked ? undefined : (event) => focusField(event, fieldId)}
              {...locked}
            >
              {linkContent(messages, label)}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
});
