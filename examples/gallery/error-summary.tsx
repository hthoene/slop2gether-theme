import { useEffect, useId, useRef, useState, type Ref } from 'react';
import {
  Button,
  Disclosure,
  ErrorSummary,
  FormField,
  ResizablePanels,
  Select,
  Tabs,
  TextField,
  Typography,
  type FieldError,
} from '@slop2gether/react';

const requiredMessage = 'This field is required.';

function validate(workspace: HTMLInputElement, email: HTMLInputElement) {
  const errors: FieldError[] = [];
  const workspaceId = workspace.value.trim();
  const messages = [];
  if (!workspaceId) {
    messages.push(requiredMessage);
  } else {
    if (workspaceId.length < 3) messages.push('Use at least 3 characters.');
    if (!/^[a-z]/i.test(workspaceId)) messages.push('Start with a letter.');
  }
  if (messages.length) {
    errors.push({ fieldId: workspace.id, fieldLabel: 'Workspace ID', message: messages });
  }
  if (!email.validity.valid) {
    errors.push({
      fieldId: email.id,
      fieldLabel: 'Email',
      message: email.validity.valueMissing ? requiredMessage : 'Enter a valid email address.',
    });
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
      style={{ padding: 'var(--s2g-space-2)' }}
      items={[
        {
          value: 'workspace',
          label: 'Workspace',
          panel: (
            <FormField label="Workspace ID (required)" error={errorFor(workspaceId)}>
              <TextField ref={workspace} id={workspaceId} defaultValue="2a" required />
            </FormField>
          ),
        },
        {
          value: 'contact',
          label: 'Contact',
          panel: (
            <Disclosure summary="Contact email">
              <FormField label="Email (required)" error={errorFor(emailId)}>
                <TextField ref={email} id={emailId} type="email" required />
              </FormField>
            </Disclosure>
          ),
        },
      ]}
    />
  );
}

function WorkspacePanels(props: WorkspaceTabsProps) {
  return (
    <ResizablePanels
      firstLabel="Workspace profile"
      secondLabel="Settings"
      collapsible={{
        panel: 'second',
        collapseLabel: 'Hide settings',
        expandLabel: 'Show settings',
      }}
      defaultSize={40}
      minSize={35}
      maxSize={45}
      style={{ '--s2g-panels-height': '16rem', '--s2g-panels-stacked-height': '35rem' }}
    >
      <div className="field-demo" style={{ padding: 'var(--s2g-space-2)' }}>
        <FormField label="Display name">
          <TextField defaultValue="Design team" />
        </FormField>
        <Typography variant="caption">
          Select Check details, then change 2a to 2ab and finally to lab. Try hiding settings first.
        </Typography>
      </div>
      <WorkspaceTabs {...props} />
    </ResizablePanels>
  );
}

const levels = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const;

export function ErrorSummaryDemo() {
  const [level, setLevel] = useState('');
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
      <FormField label="Error summary heading">
        <Select value={level} onChange={(event) => setLevel(event.target.value)}>
          <option value="">No heading (default)</option>
          {levels.map((tag) => (
            <option key={tag} value={tag}>{`Heading ${tag[1]} <${tag}>`}</option>
          ))}
        </Select>
      </FormField>
      <ErrorSummary
        headingAs={levels.find((tag) => tag === level)}
        ref={summary}
        heading={errors.length === 1 ? 'Check 1 field' : `Check ${errors.length} fields`}
        errors={errors}
      />
      <WorkspacePanels workspace={workspace} email={email} errors={errors} />
      <Button type="submit" variant="primary">
        Check details
      </Button>
      {attempt > 0 && !errors.length && <p role="status">All required fields are valid.</p>}
    </form>
  );
}
