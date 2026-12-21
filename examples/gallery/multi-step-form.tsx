import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Button,
  Card,
  DescriptionList,
  FormField,
  FormSteps,
  ResponsiveGrid,
  Select,
  Stack,
  Textarea,
  TextField,
} from '@slop2gether/react';

const headingStyle = { margin: 0, outlineOffset: 'var(--s2g-focus-offset)' };
const steps = ['Attendee', 'Workshop', 'Review'];
const sessions = ['Bookbinding', 'Screen printing', 'Wood carving'];
const emptyRegistration = { name: '', email: '', session: sessions[0], notes: '' };
type Registration = typeof emptyRegistration;

type FieldsProps = {
  step: number;
  draft: Registration;
  edit: (changes: Partial<Registration>) => void;
};

function RegistrationFields({ step, draft, edit }: FieldsProps) {
  if (step === 1) {
    return (
      <ResponsiveGrid>
        <FormField label="Full name">
          <TextField
            required
            pattern=".*\S.*"
            autoComplete="name"
            value={draft.name}
            onChange={(event) => edit({ name: event.target.value })}
          />
        </FormField>
        <FormField label="Email">
          <TextField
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

function useRegistration() {
  const [draft, setDraft] = useState(emptyRegistration);
  const [step, setStep] = useState(1);
  const [reviewed, setReviewed] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const previous = useRef(step);
  const reviewing = step === steps.length;

  useEffect(() => {
    if (previous.current !== step || submitted) heading.current?.focus();
    previous.current = step;
  }, [step, submitted]);

  function advance(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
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

  return { draft, edit, step, setStep, heading, reviewed, reviewing, submitted, advance, restart };
}

export function MultiStepForm() {
  const { draft, edit, step, setStep, heading, reviewed, reviewing, submitted, advance, restart } =
    useRegistration();

  if (submitted) {
    return (
      <Stack>
        <h3 ref={heading} tabIndex={-1} style={headingStyle}>
          Registration submitted in this demo
        </h3>
        <Summary draft={draft} />
        <Stack direction="row">
          <Button onClick={restart}>New registration</Button>
        </Stack>
      </Stack>
    );
  }

  return (
    <form aria-label="Workshop registration" onSubmit={advance}>
      <Stack>
        <FormSteps
          aria-label="Registration progress"
          steps={steps}
          current={step}
          onStepChange={setStep}
        />
        <h3 ref={heading} tabIndex={-1} style={headingStyle}>
          Step {step} of {steps.length} · {reviewing ? 'Review your registration' : steps[step - 1]}
        </h3>
        {reviewing ? (
          <Summary draft={draft} onEdit={setStep} />
        ) : (
          <RegistrationFields step={step} draft={draft} edit={edit} />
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
