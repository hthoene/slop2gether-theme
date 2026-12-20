# PasswordField

Use a masked input with a button to reveal and hide the password. Load the base,
`components/password-field.css` (includes TextField and Button) and [FormField](form-field.md) styles.

```html
<div data-s2g-theme="daylight">
  <div class="s2g-form-field">
    <label for="account-password">Password</label>
    <div class="s2g-password-field">
      <input
        class="s2g-text-field"
        id="account-password"
        name="password"
        type="password"
        autocomplete="current-password"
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
</script>
```

- **Editing** — Start masked. Use `autocomplete="current-password"` for sign-in and
  `new-password` for creation or replacement. Allow paste and password managers.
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

<FormField label="Current password">
  <PasswordField
    name="password"
    autoComplete="current-password"
    showLabel="Show current password"
    hideLabel="Hide current password"
  />
</FormField>;
```

The ref, native attributes and handlers target the input. Supply `value` with `onChange` for
controlled editing. Changing visibility leaves the value untouched. The button labels default
to “Show password” and “Hide password”.
