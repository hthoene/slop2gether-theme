import { useEffect, useId, useRef, useState, type Ref } from 'react';
import {
  Button,
  Disclosure,
  ErrorSummary,
  FormField,
  Tabs,
  TextField,
  type FieldError,
} from '@slop2gether/react';

function validate(workspace: HTMLInputElement, email: HTMLInputElement) {
  const errors: FieldError[] = [];
  if (workspace.value.trim().length < 3) {
    errors.push({
      fieldId: workspace.id,
      message: 'Use at least 3 characters for the workspace ID.',
    });
  }
  if (!email.validity.valid) {
    errors.push({ fieldId: email.id, message: 'Enter a valid email address.' });
  }
  return errors;
}

type WorkspaceTabsProps = {
  workspace: Ref<HTMLInputElement>;
  email: Ref<HTMLInputElement>;
  errors: FieldError[];
};

function WorkspaceTabs({ workspace, email, errors }: WorkspaceTabsProps) {
  const workspaceId = useId();
  const emailId = useId();
  const errorFor = (id: string) => errors.find((error) => error.fieldId === id)?.message;

  return (
    <Tabs
      label="Workspace settings"
      items={[
        {
          value: 'workspace',
          label: 'Workspace',
          panel: (
            <FormField label="Workspace ID (required)" error={errorFor(workspaceId)}>
              <TextField ref={workspace} id={workspaceId} defaultValue="ux" required />
            </FormField>
          ),
        },
        {
          value: 'contact',
          label: 'Contact',
          panel: (
            <Disclosure summary="Contact email">
              <FormField label="Email (required)" error={errorFor(emailId)}>
                <TextField ref={email} id={emailId} type="email" defaultValue="team@" required />
              </FormField>
            </Disclosure>
          ),
        },
      ]}
    />
  );
}

export function ErrorSummaryDemo() {
  const summary = useRef<HTMLDivElement>(null);
  const workspace = useRef<HTMLInputElement>(null);
  const email = useRef<HTMLInputElement>(null);
  const [attempt, setAttempt] = useState(0);
  const [errors, setErrors] = useState<FieldError[]>([]);

  function checkFields() {
    if (workspace.current && email.current) {
      setErrors(validate(workspace.current, email.current));
    }
  }

  useEffect(() => summary.current?.focus(), [attempt]);

  return (
    <form
      className="field-demo"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        checkFields();
        setAttempt(attempt + 1);
      }}
      onChange={() => attempt && checkFields()}
    >
      <ErrorSummary
        ref={summary}
        heading={errors.length === 1 ? 'Check 1 field' : `Check ${errors.length} fields`}
        errors={errors}
      />
      <WorkspaceTabs workspace={workspace} email={email} errors={errors} />
      <Button type="submit" variant="primary">
        Check details
      </Button>
      {attempt > 0 && !errors.length && <p role="status">Both fields are valid.</p>}
    </form>
  );
}
