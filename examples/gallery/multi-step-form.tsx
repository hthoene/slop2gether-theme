import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import {
  Button,
  Card,
  DescriptionList,
  ErrorSummary,
  FormField,
  FormSteps,
  ResponsiveGrid,
  Select,
  Stack,
  Textarea,
  TextField,
  Typography,
  type FieldError,
} from '@slop2gether/react';

const headingStyle = { outlineOffset: 'var(--s2g-focus-offset)' };
const steps = ['Attendee', 'Workshop', 'Review'];
const sessions = ['Bookbinding', 'Screen printing', 'Wood carving'];
const emptyRegistration = { name: '', email: '', session: sessions[0], notes: '' };
type Registration = typeof emptyRegistration;

type FieldsProps = {
  draft: Registration;
  edit: (changes: Partial<Registration>) => void;
};

function attendeeErrors(form: HTMLFormElement) {
  const errors: FieldError[] = [];
  const name = form.elements.namedItem('fullName');
  const email = form.elements.namedItem('email');
  if (name instanceof HTMLInputElement && !name.validity.valid) {
    errors.push({
      fieldId: name.id,
      fieldLabel: 'Full name',
      message: 'Enter your full name.',
    });
  }
  if (email instanceof HTMLInputElement && !email.validity.valid) {
    errors.push({
      fieldId: email.id,
      fieldLabel: 'Email',
      message: email.validity.valueMissing
        ? 'Enter your email address.'
        : 'Use a format like name@example.com.',
    });
  }
  return errors;
}

function useAttendeeValidation() {
  const summary = useRef<HTMLDivElement>(null);
  const [errors, setErrors] = useState<FieldError[]>([]);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => summary.current?.focus(), [attempt]);

  function check(form: HTMLFormElement) {
    const issues = attendeeErrors(form);
    setErrors(issues);
    setAttempt(issues.length ? attempt + 1 : 0);
    return !issues.length;
  }

  function recheck(event: FormEvent<HTMLFormElement>) {
    if (attempt) setErrors(attendeeErrors(event.currentTarget));
  }

  return { summary, errors, check, recheck };
}

function AttendeeFields({ draft, edit, errors }: FieldsProps & { errors: FieldError[] }) {
  const nameId = useId();
  const emailId = useId();
  const errorFor = (id: string) => errors.find((error) => error.fieldId === id)?.message;

  return (
    <ResponsiveGrid style={{ alignItems: 'start' }}>
      <FormField label="Full name" error={errorFor(nameId)}>
        <TextField
          id={nameId}
          name="fullName"
          required
          pattern=".*\S.*"
          autoComplete="name"
          value={draft.name}
          onChange={(event) => edit({ name: event.target.value })}
        />
      </FormField>
      <FormField label="Email" error={errorFor(emailId)}>
        <TextField
          id={emailId}
          name="email"
          required
          type="email"
          autoComplete="email"
          value={draft.email}
          onChange={(event) => edit({ email: event.target.value })}
        />
      </FormField>
    </ResponsiveGrid>
  );
}

function WorkshopFields({ draft, edit }: FieldsProps) {
  return (
    <ResponsiveGrid style={{ alignItems: 'start' }}>
      <FormField label="Session">
        <Select value={draft.session} onChange={(event) => edit({ session: event.target.value })}>
          {sessions.map((session) => (
            <option key={session}>{session}</option>
          ))}
        </Select>
      </FormField>
      <FormField label="Notes for the instructor (optional)">
        <Textarea
          rows={3}
          value={draft.notes}
          onChange={(event) => edit({ notes: event.target.value })}
        />
      </FormField>
    </ResponsiveGrid>
  );
}

function Summary({ draft, onEdit }: { draft: Registration; onEdit?: (step: number) => void }) {
  const sections = [
    [
      { id: 'name', label: 'Full name', value: <bdi>{draft.name}</bdi> },
      { id: 'email', label: 'Email', value: <bdi>{draft.email}</bdi> },
    ],
    [
      { id: 'session', label: 'Session', value: draft.session },
      {
        id: 'notes',
        label: 'Notes for the instructor',
        value: (
          <bdi style={{ whiteSpace: 'pre-wrap' }}>{draft.notes.trim() ? draft.notes : 'None'}</bdi>
        ),
      },
    ],
  ];

  return (
    <ResponsiveGrid>
      {sections.map((items, index) => (
        <Card
          key={steps[index]}
          heading={steps[index]}
          headingAs="h4"
          actions={
            onEdit && (
              <Button onClick={() => onEdit(index + 1)}>Edit {steps[index].toLowerCase()}</Button>
            )
          }
        >
          <DescriptionList items={items} />
        </Card>
      ))}
    </ResponsiveGrid>
  );
}

function useStepHeading(step: number) {
  const heading = useRef<HTMLHeadingElement>(null);
  const previous = useRef(step);

  useEffect(() => {
    if (previous.current !== step) heading.current?.focus();
    previous.current = step;
  }, [step]);

  return heading;
}

function useRegistration() {
  const [draft, setDraft] = useState(emptyRegistration);
  const [step, setStep] = useState(1);
  const [reviewed, setReviewed] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const validation = useAttendeeValidation();
  const heading = useStepHeading(step);
  const reviewing = step === steps.length;

  function advance(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === 1 && !validation.check(event.currentTarget)) return;
    if (reviewing) {
      setSubmitted(true);
    } else if (reviewed || step === steps.length - 1) {
      setReviewed(true);
      setStep(steps.length);
    } else {
      setStep(step + 1);
    }
  }

  function restart() {
    setDraft(emptyRegistration);
    setReviewed(false);
    setSubmitted(false);
    setStep(1);
  }

  function edit(changes: Partial<Registration>) {
    setDraft((current) => ({ ...current, ...changes }));
  }

  return {
    draft,
    edit,
    step,
    setStep,
    heading,
    reviewed,
    reviewing,
    submitted,
    advance,
    restart,
    validation,
  };
}

function Confirmation({ draft, restart }: { draft: Registration; restart: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <Stack>
      <Typography as="h3" variant="heading" ref={heading} tabIndex={-1} style={headingStyle}>
        Registration submitted in this demo
      </Typography>
      <Summary draft={draft} />
      <Stack direction="row">
        <Button onClick={restart}>New registration</Button>
      </Stack>
    </Stack>
  );
}

export function MultiStepForm() {
  const form = useRegistration();
  const { draft, edit, step, setStep, reviewed, reviewing, validation } = form;

  if (form.submitted) return <Confirmation draft={draft} restart={form.restart} />;

  return (
    <form
      aria-label="Workshop registration"
      noValidate
      onSubmit={form.advance}
      onChange={validation.recheck}
    >
      <Stack>
        <FormSteps
          aria-label="Registration progress"
          steps={steps}
          current={step}
          errorSteps={validation.errors.length ? [1] : []}
          onStepChange={setStep}
        />
        <Typography as="h3" variant="heading" ref={form.heading} tabIndex={-1} style={headingStyle}>
          Step {step} of {steps.length} · {reviewing ? 'Review your registration' : steps[step - 1]}
        </Typography>
        <ErrorSummary
          ref={validation.summary}
          heading="Check your attendee details"
          headingAs="h4"
          errors={validation.errors}
        />
        {reviewing ? (
          <Summary draft={draft} onEdit={setStep} />
        ) : step === 1 ? (
          <AttendeeFields draft={draft} edit={edit} errors={validation.errors} />
        ) : (
          <WorkshopFields draft={draft} edit={edit} />
        )}
        <Stack direction="row" justify="end" gap="small">
          {step > 1 && <Button onClick={() => setStep(step - 1)}>Back</Button>}
          <Button type="submit" variant="primary">
            {reviewing ? 'Submit registration' : reviewed ? 'Return to review' : 'Next'}
          </Button>
        </Stack>
      </Stack>
    </form>
  );
}
