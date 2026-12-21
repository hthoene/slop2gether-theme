import { useEffect, useRef, useState } from 'react';
import {
  Button,
  DescriptionList,
  FormField,
  FormSteps,
  Switch,
  TextField,
  Typography,
} from '@slop2gether/react';
import type { Example } from './gallery';

const steps = ['Event', 'Venue', 'Review'];

function useStepFocus(step: number) {
  const field = useRef<HTMLInputElement>(null);
  const review = useRef<HTMLElement>(null);
  const previous = useRef(step);

  useEffect(() => {
    if (previous.current !== step) (field.current ?? review.current)?.focus();
    previous.current = step;
  }, [step]);

  return { field, review };
}

function ReviewDetails({ values, onEdit }: { values: string[]; onEdit: (step: number) => void }) {
  return (
    <DescriptionList
      items={values.map((value, index) => ({
        id: steps[index],
        label: `${steps[index]} name`,
        value: (
          <div className="row">
            <bdi>{value.trim() || (index === 1 ? 'Skipped' : 'Missing')}</bdi>
            <Button
              aria-label={`Edit ${steps[index].toLowerCase()} name`}
              onClick={() => onEdit(index + 1)}
            >
              Edit
            </Button>
          </div>
        ),
      }))}
    />
  );
}

function useStepNavigation() {
  const [{ step, editing }, navigate] = useState({ step: 1, editing: false });
  const [reviewed, setReviewed] = useState(false);

  function editStep(target: number) {
    navigate({ step: target, editing: editing || step === steps.length });
  }

  function next() {
    if (step < steps.length) {
      if (step === steps.length - 1) setReviewed(true);
      navigate({ step: editing ? steps.length : step + 1, editing: false });
    }
  }

  function back() {
    navigate({ step: step - 1, editing: false });
  }

  return { step, editing, reviewed, editStep, next, back };
}

function FormStepsDemo() {
  const { step, editing, reviewed, editStep, next, back } = useStepNavigation();
  const [locked, setLocked] = useState(false);
  const [eventName, setEventName] = useState('');
  const [venue, setVenue] = useState('');
  const { field, review } = useStepFocus(step);
  const position = `Step ${step} of ${steps.length}`;
  const values = [eventName, venue];
  const errorSteps = reviewed && !eventName.trim() ? [1] : [];
  const skipVenue = !venue.trim();
  const nextLabel = editing ? 'Return to review' : 'Next';

  return (
    <form
      className="field-demo"
      onSubmit={(event) => {
        event.preventDefault();
        next();
      }}
    >
      <label className="row">
        Lock step buttons
        <Switch checked={locked} onChange={(event) => setLocked(event.currentTarget.checked)} />
      </label>
      <FormSteps
        aria-label="Event details"
        aria-disabled={locked}
        steps={steps}
        current={step}
        optionalSteps={[2]}
        errorSteps={errorSteps}
        skippedSteps={skipVenue ? [2] : []}
        onStepChange={editStep}
      />
      {step === steps.length ? (
        <>
          <Typography as="h3" variant="heading" ref={review} tabIndex={-1}>
            {position} · Review
          </Typography>
          <ReviewDetails values={values} onEdit={editStep} />
        </>
      ) : (
        <FormField
          key={step}
          label={`${position} · ${step === 1 ? 'Event name' : 'Venue name (optional)'}`}
          hint={
            step === 2
              ? 'Leave this blank to skip it. Select Venue in Review to add it later.'
              : reviewed
                ? undefined
                : 'Leave the event name blank to see an error in Review.'
          }
          error={errorSteps.includes(step) ? 'Enter the event name.' : null}
        >
          <TextField
            ref={field}
            value={values[step - 1]}
            onChange={(event) => (step === 1 ? setEventName : setVenue)(event.target.value)}
            placeholder={step === 1 ? 'Summer concert' : 'Riverside Park'}
          />
        </FormField>
      )}
      <div className="row">
        <Button disabled={step === 1} onClick={back}>
          Back
        </Button>
        {step < steps.length && (
          <Button type="submit" variant="primary">
            {step === 2 && skipVenue ? 'Skip venue' : nextLabel}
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
