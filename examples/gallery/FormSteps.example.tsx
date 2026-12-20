import { useEffect, useRef, useState } from 'react';
import { Button, FormField, FormSteps, TextField } from '@slop2gether/react';
import type { Example } from './gallery';

const steps = ['Event', 'Venue', 'Review'];

function useStepFocus(step: number) {
  const field = useRef<HTMLInputElement>(null);
  const review = useRef<HTMLParagraphElement>(null);
  const previous = useRef(step);

  useEffect(() => {
    if (previous.current !== step) (field.current ?? review.current)?.focus();
    previous.current = step;
  }, [step]);

  return { field, review };
}

function FormStepsDemo() {
  const [step, setStep] = useState(1);
  const [eventName, setEventName] = useState('');
  const [venue, setVenue] = useState('');
  const { field, review } = useStepFocus(step);
  const position = `Step ${step} of ${steps.length}`;

  return (
    <form
      className="field-demo"
      onSubmit={(event) => {
        event.preventDefault();
        if (step < steps.length) setStep(step + 1);
      }}
    >
      <FormSteps aria-label="Event details" steps={steps} current={step} />
      {step === steps.length ? (
        <p ref={review} tabIndex={-1}>
          <strong>{position} · Review</strong>
          <br />
          {eventName || 'Untitled event'} at {venue || 'a venue to be confirmed'}
        </p>
      ) : (
        <FormField key={step} label={`${position} · ${steps[step - 1]} name`}>
          <TextField
            ref={field}
            value={step === 1 ? eventName : venue}
            onChange={(event) => (step === 1 ? setEventName : setVenue)(event.target.value)}
            placeholder={step === 1 ? 'Summer concert' : 'Riverside Park'}
          />
        </FormField>
      )}
      <div className="row">
        <Button disabled={step === 1} onClick={() => setStep(step - 1)}>
          Back
        </Button>
        {step < steps.length && (
          <Button type="submit" variant="primary">
            Next
          </Button>
        )}
      </div>
    </form>
  );
}

export default {
  group: 'Fields',
  render: FormStepsDemo,
  icon: 'M2 6l2 2 4-4 M11 6h10 M3 12h3 M11 12h10 M3 18h3 M11 18h10',
} satisfies Example;
