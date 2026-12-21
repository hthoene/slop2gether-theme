import { useRef, useState, type FormEvent } from 'react';
import { Button, FormField, Notice, PasswordField, Stack, TextField } from '@slop2gether/react';

type SignInFormProps = {
  onSignIn: (email: string, password: string) => Promise<boolean>;
  sample?: { email: string; password: string };
};

type Status = 'idle' | 'loading' | 'invalid' | 'unavailable' | 'success';

function Feedback({ status, sample }: { status: Status; sample: SignInFormProps['sample'] }) {
  if (status === 'success') {
    return (
      <Notice role="status" label={sample ? 'Demo complete' : 'Signed in'}>
        {sample ? 'The sample details matched. No session was created.' : 'Welcome back.'}
      </Notice>
    );
  }
  if (status !== 'invalid' && status !== 'unavailable') return null;
  return (
    <Notice variant="error" role="alert" label="Couldn’t sign in">
      {status === 'unavailable' ? (
        'Sign-in is unavailable. Try again in a moment.'
      ) : sample ? (
        <>
          Use <bdi>{sample.email}</bdi> and the sample password <bdi>{sample.password}</bdi>.
        </>
      ) : (
        'Check your email address and password and try again.'
      )}
    </Notice>
  );
}

function useSignIn(onSignIn: SignInFormProps['onSignIn']) {
  const email = useRef<HTMLInputElement>(null);
  const password = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<Status>('idle');
  const loading = status === 'loading';

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading || !email.current || !password.current) return;
    const form = event.currentTarget;
    setStatus('loading');
    try {
      const accepted = await onSignIn(email.current.value, password.current.value);
      if (accepted) form.reset();
      setStatus(accepted ? 'success' : 'invalid');
    } catch {
      setStatus('unavailable');
    }
  }

  return { email, password, status, loading, submit, clear: () => setStatus('idle') };
}

export function SignInForm({ onSignIn, sample }: SignInFormProps) {
  const { email, password, status, loading, submit, clear } = useSignIn(onSignIn);

  return (
    <form
      aria-label={sample ? 'Sign-in demo' : 'Sign in'}
      autoComplete={sample ? 'off' : 'on'}
      onSubmit={submit}
      onChange={clear}
    >
      <Stack>
        <FormField label="Email address">
          <TextField
            ref={email}
            type="email"
            required
            readOnly={loading}
            autoComplete={sample ? 'off' : 'username'}
            defaultValue={sample?.email}
          />
        </FormField>
        <FormField label="Password">
          <PasswordField
            ref={password}
            required
            readOnly={loading}
            autoComplete={sample ? 'new-password' : 'current-password'}
            defaultValue={sample?.password}
          />
        </FormField>
        <Button type="submit" variant="primary" loading={loading}>
          Sign in
        </Button>
        <Feedback status={status} sample={sample} />
      </Stack>
    </form>
  );
}

const sample = { email: 'alex@example.com', password: 'Studio-42' };

function checkSample(email: string, password: string) {
  const matches = email === sample.email && password === sample.password;
  return new Promise<boolean>((resolve) => setTimeout(() => resolve(matches), 1000));
}

export function SignInFormDemo() {
  return (
    <div style={{ paddingBlockEnd: 'var(--s2g-space-4)' }}>
      <SignInForm sample={sample} onSignIn={checkSample} />
    </div>
  );
}
