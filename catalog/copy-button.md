# CopyButton

Copy short, visible text on request. Keep the source selectable for manual copying when the
browser blocks clipboard access. Load the base and `components/copy-button.css`, which includes
[Button](button.md).

```html
<div data-s2g-theme="keynote">
  <code id="invite-code">STUDIO-4826</code>
  <span class="s2g-copy-button">
    <button class="s2g-button" type="button" aria-describedby="copy-result">Copy code</button>
    <span
      id="copy-result"
      role="status"
      aria-atomic="true"
      data-success="Code copied"
      data-error="Copy failed. Select and copy the code manually."
    >
      <span></span>
    </span>
  </span>
</div>
<script>
  const code = document.getElementById('invite-code');
  const status = document.getElementById('copy-result');
  const button = status.previousElementSibling;
  let timer;
  button.addEventListener('click', async () => {
    if (button.getAttribute('aria-disabled') === 'true') return;
    clearTimeout(timer);
    button.setAttribute('aria-disabled', 'true');
    button.setAttribute('aria-busy', 'true');
    status.dataset.state = 'pending';
    status.firstElementChild.textContent = '';
    try {
      await navigator.clipboard.writeText(code.textContent);
      status.dataset.state = 'success';
      status.firstElementChild.textContent = status.dataset.success;
      timer = setTimeout(() => {
        delete status.dataset.state;
        status.firstElementChild.textContent = '';
      }, 3000);
    } catch {
      status.dataset.state = 'error';
      status.firstElementChild.textContent = status.dataset.error;
    } finally {
      button.removeAttribute('aria-disabled');
      button.removeAttribute('aria-busy');
    }
  });
</script>
```

- **Activation** — Use HTTPS or localhost. Call `writeText` directly from the click handler.
  Tab to the button and press Enter or Space, or click or tap it. Report success only when
  the promise resolves.
- **Focus** — Keep the button focusable during the write with `aria-disabled` and `aria-busy`.
  Ignore repeat clicks in the handler. Leave focus where the user moved it when the write ends.
- **Feedback** — Keep the live region mounted outside the busy button. Its inner span shares
  a grid cell with invisible copies of both messages so even wrapped translations fit from
  the start. Give each status a unique ID. Clear stale results when the source changes.
- **Recovery** — Handle missing clipboard support and rejected writes together. Offer manual
  copying and allow another attempt. Never read the clipboard to verify the result.

## React

```tsx
import { CopyButton } from '@slop2gether/react/copy-button';

export function InviteCode({ code }: { code: string }) {
  return (
    <div>
      <code>{code}</code>
      <CopyButton
        text={code}
        aria-disabled={!code}
        successMessage="Code copied"
        successDurationMs={3000}
      >
        Copy code
      </CopyButton>
    </div>
  );
}
```

Pass the exact `text` to copy. Localize the children (default “Copy”), `successMessage` and
`errorMessage`. By default, the result stays visible until another attempt or a change to `text`.

Set `successDurationMs` to a positive number of milliseconds to clear only the confirmation.
Each successful copy starts a fresh delay. Errors stay visible until the next attempt or text
change. Leave the live region in place so the button stays put when the message clears.

Use `aria-disabled={true}` or `aria-disabled="true"` to keep the button focusable while blocking
both `onClick` and clipboard writes. Use native `disabled` to remove it from the tab order.

The ref, variant, native attributes and handlers target Button. Call `event.preventDefault()`
in `onClick` to cancel the write. CopyButton manages loading and always uses `type="button"`.
