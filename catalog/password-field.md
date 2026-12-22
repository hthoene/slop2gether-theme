# PasswordField

Use a masked input with a button to reveal and hide the password. Load the base,
`components/password-field.css` (includes TextField, Button and Notice) and [FormField](form-field.md) styles.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-form-field">
    <label for="account-password">New password</label>
    <div class="s2g-password-field">
      <input
        class="s2g-text-field"
        id="account-password"
        name="password"
        type="password"
        autocomplete="new-password"
        aria-describedby="password-requirements"
        autocapitalize="none"
        autocorrect="off"
        spellcheck="false"
      />
      <button
        class="s2g-button"
        type="button"
        aria-controls="account-password"
        aria-label="Show password"
        title="Show password"
        hidden
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <path d="M2 12Q12 -4 22 12Q12 28 2 12Z" />
          <circle cx="12" cy="12" r="3" />
          <path d="M3 3l18 18" visibility="hidden" />
        </svg>
      </button>
      <div
        class="s2g-notice s2g-password-caps-lock"
        role="status"
        data-variant="warning"
        data-hint="Caps Lock is on"
      ></div>
      <ul class="s2g-password-requirements" id="password-requirements" role="list">
        <li data-met="false" aria-live="polite" aria-atomic="true">
          <span aria-hidden="true"></span>
          <span>At least 12 characters <span class="s2g-password-status">Pending</span></span>
        </li>
        <li data-met="false" aria-live="polite" aria-atomic="true">
          <span aria-hidden="true"></span>
          <span>A number <span class="s2g-password-status">Pending</span></span>
        </li>
      </ul>
    </div>
  </div>
</div>
<script>
  const password = document.getElementById('account-password');
  const toggle = password.nextElementSibling;
  toggle.addEventListener('click', () => {
    const { selectionStart, selectionEnd, selectionDirection } = password;
    const reveal = password.type === 'password';
    password.type = reveal ? 'text' : 'password';
    toggle.title = reveal ? 'Hide password' : 'Show password';
    toggle.setAttribute('aria-label', toggle.title);
    toggle
      .querySelector('path:last-child')
      .setAttribute('visibility', reveal ? 'visible' : 'hidden');
    password.focus();
    password.setSelectionRange(selectionStart, selectionEnd, selectionDirection);
  });
  toggle.hidden = false;

  const hint = password.parentElement.querySelector('.s2g-password-caps-lock');
  function updateCapsLock(event) {
    const active = !password.readOnly && event.getModifierState('CapsLock');
    const text = active ? hint.dataset.hint : '';
    if (hint.textContent !== text) hint.textContent = text;
  }
  password.addEventListener('keydown', updateCapsLock);
  password.addEventListener('keyup', updateCapsLock);
  password.addEventListener('blur', () => {
    hint.textContent = '';
  });

  const rules = document.getElementById('password-requirements').children;
  function showResult(rule, met) {
    if (rule.dataset.met === String(met)) return;
    rule.dataset.met = String(met);
    rule.querySelector('.s2g-password-status').textContent = met ? 'Met' : 'Pending';
  }
  function checkPassword() {
    showResult(rules[0], password.value.length >= 12);
    showResult(rules[1], /[0-9]/.test(password.value));
  }
  checkPassword();
  password.addEventListener('input', checkPassword);
  password.form?.addEventListener('reset', () => setTimeout(checkPassword, 0));
</script>
```

- **Editing** — Start masked. Use `autocomplete="current-password"` for sign-in and
  `new-password` for creation or replacement. Allow paste and password managers.
- **Caps Lock** — The optional status region reserves room for the localized `data-hint` text.
  Keep it empty until the keyboard reports Caps Lock. Clear it on blur or when Caps Lock turns
  off. Some keyboards never report this state. Do not infer it from the password or block submission.
- **Requirements** — For a new password, match the labels and checks to the application's rules.
  A check mark means met and an empty square means pending. Keep the text status in sync for
  screen readers. Append the list ID to any existing `aria-describedby` IDs. Omit the list,
  its ID reference and checks for sign-in. The list is guidance only. Keep validation in the app.
- **Interaction** — Tap the button or Tab to it and press Space or Enter. Restore focus, caret
  and selection on the same input so typing can continue. Keep Enter in the input available
  for form submission.
- **Names and states** — Keep the label visible. Localize both button actions and distinguish
  multiple passwords by name. Disable both controls together. A read-only password can still
  be revealed. Describe any validation error through FormField.
- **Layout** — The input scrolls horizontally while the button keeps its own column. Set
  `min-inline-size: 0` on enclosing flex or grid items. Adjust `--s2g-control-height` on FormField
  to resize both controls together.

## React

```tsx
import { FormField, PasswordField } from '@slop2gether/react';

<FormField label="New password">
  <PasswordField
    name="password"
    autoComplete="new-password"
    hideOnBlur
    capsLockHint="Caps Lock is on"
    requirements={[
      { label: 'At least 12 characters', test: (value) => value.length >= 12 },
      { label: 'A number', test: (value) => /[0-9]/.test(value) },
    ]}
  />
</FormField>;
```

The ref, native attributes and handlers target the input. Supply `value` with `onChange` for
controlled editing. Changing visibility leaves the value untouched. The button labels default
to “Show password” and “Hide password”.

Set `aria-disabled="true"` to mask the password and disable the reveal button. The input
stays focusable and submits its value. Unlocking leaves the password masked until the user
reveals it again. Use `readOnly` to allow revealing without editing.

By default, a revealed password stays visible when focus leaves. Set `hideOnBlur` to mask
it automatically when focus leaves both the input and the button. Tabbing between them
keeps the current visibility. Automatic masking leaves focus on the new target.

Set `capsLockHint` to a short message in the user's language to enable the hint for editable
passwords. Omit it to keep the default layout without a status row.

Pass `requirements` as a list of unique labels and synchronous tests of the current value.
Omit it or pass an empty list to hide the checklist. Localize the status text with `metLabel`
and `pendingLabel` (defaults “Met” and “Pending”). Keep passwords out of labels and messages.
