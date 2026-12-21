import { forwardRef, useId, type MouseEvent } from 'react';
import { classes, type ControlProps } from './control.js';

export type FieldError = { fieldId: string; fieldLabel?: string; message: string };

export type ErrorSummaryProps = Omit<ControlProps<'div'>, 'children' | 'aria-labelledby'> & {
  heading: string;
  headingAs?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  errors: readonly FieldError[];
};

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
  if (!errors.length) return null;
  const Heading = headingAs ?? 'strong';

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
        {errors.map(({ fieldId, fieldLabel, message }) => (
          <li key={fieldId}>
            <a
              href={`#${encodeURIComponent(fieldId)}`}
              onClick={(event) => focusField(event, fieldId)}
            >
              {fieldLabel?.trim() ? (
                <span>
                  <bdi>{fieldLabel}</bdi> — <bdi>{message}</bdi>
                </span>
              ) : (
                message
              )}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
});
