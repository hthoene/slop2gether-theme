import { useState } from 'react';
import {
  Button,
  emptySignature,
  isSignatureEmpty,
  SignatureField,
  signaturePng,
  signatureSvg,
  Stack,
  Switch,
} from '@slop2gether/react';
import type { Example } from './gallery';

function download(file: Blob, name: string) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function SignatureFieldDemo() {
  const [signature, setSignature] = useState(emptySignature);
  const [locked, setLocked] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');
  const empty = isSignatureEmpty(signature);

  return (
    <form
      className="field-demo"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setError(empty ? 'Sign for the key, or choose Type and enter your name.' : '');
        const text = String(new FormData(event.currentTarget).get('signature'));
        setSaved(empty ? '' : `Saved ${text.length} characters of signature data.`);
        if (empty) event.currentTarget.querySelector<HTMLElement>('#key-receipt')?.focus();
      }}
    >
      <SignatureField
        id="key-receipt"
        label="Boathouse key received by"
        hint="Sign with a finger, pen or mouse."
        name="signature"
        required
        readOnly={locked}
        error={error}
        value={signature}
        onValueChange={(value) => {
          setSignature(value);
          setError('');
          setSaved('');
        }}
      />
      <label className="row">
        Read only
        <Switch checked={locked} onChange={(event) => setLocked(event.currentTarget.checked)} />
      </label>
      <Stack direction="row" gap="small">
        <Button type="submit" variant="primary">
          Save receipt
        </Button>
        <Button
          disabled={empty}
          onClick={() =>
            download(
              new Blob([signatureSvg(signature)], { type: 'image/svg+xml' }),
              'signature.svg',
            )
          }
        >
          SVG
        </Button>
        <Button
          disabled={empty}
          onClick={async () => {
            const png = await signaturePng(signature);
            if (png) download(png, 'signature.png');
          }}
        >
          PNG
        </Button>
      </Stack>
      <output>{saved}</output>
    </form>
  );
}

export default {
  group: 'Fields',
  render: SignatureFieldDemo,
  icon: 'M3 20h18 M4 15c3 0 6-11 8-11s-3 11-1 11 3-5 5-5-1 4 1 4 2-1 3-1',
} satisfies Example;
