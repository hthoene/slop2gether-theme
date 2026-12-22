# ConsentChoices

Ask website visitors about optional cookies and external content. **Decline** and **Accept** look
the same and each takes one click. **Choose by purpose** opens the settings directly. The page
stays readable and usable until the visitor answers, and no answer means nothing optional runs.
For a map or video that waits for permission in its place, add [ExternalContent](external-content.md).

**What it does not do** — This component alone does not make a site legally compliant. It only
collects a choice. Your application decides which purposes exist, stores the choice, keeps optional
scripts and requests back until they are allowed, and stops them after withdrawal. Have the texts,
purposes and your record of consent checked for the countries you serve.

## HTML

Load `@slop2gether/theme/base.css` and `@slop2gether/theme/components/consent-choices.css`. It
includes the [Button](button.md), [Dialog](dialog.md), [SettingRow](setting-row.md) and
[Switch](switch.md) styles. Put the notice first in the themed container, so it comes first for
keyboard and screen reader users. Keep it `hidden` until the script has read the stored choice.

```html
<div data-s2g-theme="daylight">
  <section class="s2g-consent-choices" id="consent" aria-labelledby="consent-title" hidden>
    <div>
      <div data-text>
        <h2 id="consent-title">Allow maps and visit counts?</h2>
        <p>
          Harrowmap would receive your IP address. We would count which pages you open. Change this
          under Privacy choices at the end of any page.
        </p>
      </div>
      <div data-actions>
        <button class="s2g-button" type="button" data-consent="decline">Decline</button>
        <button class="s2g-button" type="button" data-consent="accept">Accept</button>
        <button class="s2g-button" type="button" aria-haspopup="dialog" data-consent="choose">
          Choose by purpose
        </button>
      </div>
    </div>
  </section>
  <p class="s2g-consent-status" id="consent-status" role="status"></p>
  <dialog
    class="s2g-dialog s2g-consent-settings"
    id="consent-settings"
    closedby="any"
    data-sticky-actions="true"
    aria-labelledby="consent-settings-title"
  >
    <div class="s2g-dialog-body">
      <h2 class="s2g-dialog-title" id="consent-settings-title">Privacy choices</h2>
      <p class="s2g-dialog-description">Changes apply straight away.</p>
      <p role="status" data-state>Everything optional is off</p>
      <div class="s2g-setting-row">
        <div class="s2g-setting-row-text">
          <label for="consent-maps">Maps</label>
          <div class="s2g-form-field-hint" id="consent-maps-hint">
            Harrowmap receives your IP address and the area you view.
          </div>
        </div>
        <div class="s2g-setting-row-control">
          <input
            class="s2g-switch"
            type="checkbox"
            role="switch"
            id="consent-maps"
            data-purpose="maps"
            aria-describedby="consent-maps-hint"
          />
        </div>
      </div>
      <div class="s2g-setting-row">
        <div class="s2g-setting-row-text">
          <label for="consent-visits">Visit counts</label>
          <div class="s2g-form-field-hint" id="consent-visits-hint">
            One cookie for 30 days shows us which pages people open. Only we see it.
          </div>
        </div>
        <div class="s2g-setting-row-control">
          <input
            class="s2g-switch"
            type="checkbox"
            role="switch"
            id="consent-visits"
            data-purpose="visits"
            aria-describedby="consent-visits-hint"
          />
        </div>
      </div>
    </div>
    <div class="s2g-dialog-actions">
      <button class="s2g-button" type="button" data-consent="decline">Decline all</button>
      <button class="s2g-button" type="button" data-consent="accept">Accept all</button>
      <button class="s2g-button" type="button" data-variant="primary" data-consent="done">
        Done
      </button>
    </div>
  </dialog>
  <main>
    <h1>Heron Ferry</h1>
    <p>Boats leave Saltholm on the hour and Wick Quay at half past.</p>
  </main>
  <footer>
    <button class="s2g-button" type="button" id="privacy-choices">Privacy choices</button>
  </footer>
</div>
<script type="module">
  import { connectConsentChoices } from '@slop2gether/theme/components/consent-choices.mjs';

  const key = 'heron-ferry-consent-v1';
  let value = {};
  try {
    value = JSON.parse(localStorage.getItem(key)) ?? {};
  } catch {
    // Storage is blocked or damaged, so ask again.
  }

  const consent = connectConsentChoices({
    notice: document.querySelector('#consent'),
    dialog: document.querySelector('#consent-settings'),
    status: document.querySelector('#consent-status'),
    value,
    onValueChange(next) {
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // The choice still applies to this page.
      }
      // Start allowed scripts here. Stop withdrawn ones and delete their cookies.
    },
  });
  document.querySelector('#privacy-choices').addEventListener('click', consent.open);
</script>
```

`setValue` applies a choice made elsewhere, such as **Always load** on a map, without calling
`onValueChange`. Pass `describe(allowed, total)` to translate the state. Call `disconnect` before
removing the notice.

## React

```tsx
import { useState } from 'react';
import { Button, ConsentChoices, type ConsentValue } from '@slop2gether/react';

export function FerryPage() {
  const [consent, setConsent] = useState<ConsentValue>({});
  const [open, setOpen] = useState(false);

  return (
    <>
      <ConsentChoices
        heading="Allow maps and visit counts?"
        purposes={[
          {
            id: 'maps',
            label: 'Maps',
            description: 'Harrowmap receives your IP address and the area you view.',
          },
          {
            id: 'visits',
            label: 'Visit counts',
            description: 'One cookie for 30 days shows us which pages people open. Only we see it.',
          },
        ]}
        value={consent}
        onValueChange={setConsent}
        open={open}
        onOpenChange={setOpen}
        settingsDescription="Changes apply straight away."
      >
        <p>
          Harrowmap would receive your IP address. We would count which pages you open. Change this
          under Privacy choices at the end of any page.
        </p>
      </ConsentChoices>
      <main>
        <h1>Heron Ferry</h1>
        <p>Boats leave Saltholm on the hour and Wick Quay at half past.</p>
      </main>
      <footer>
        <Button onClick={() => setOpen(true)}>Privacy choices</Button>
      </footer>
    </>
  );
}
```

- **Value** — One boolean per purpose `id`. A missing purpose is off and still open, so the notice
  shows while any purpose is missing. Start with `{}`, never with `true`. A purpose you add later
  asks again by itself. Change a purpose's `id` when its provider or use changes.
- **Storage** — Save the value in `onValueChange` and read it before the first paint, so returning
  visitors do not see the notice flash. Decide how long a choice lasts and ask again after that,
  with the same period for both answers.
- **Settings** — Switches apply at once and start off. **Decline all** withdraws everything in one
  click. **Done** also records untouched purposes as off. Escape or the backdrop records nothing
  further, so an unanswered notice stays.
- **Withdrawal** — Show a button for the settings on every page, such as **Privacy choices** in the
  [SiteFooter](site-footer.md). A script that already ran stays in memory. Delete its cookies and
  reload the page if it cannot be stopped otherwise.
- **Text** — Name each purpose, who receives what and for how long in a sentence or two. Do not
  imply that the site needs a yes. Mention storage that the site cannot work without in
  `settingsDescription` and leave it out of `purposes`. Translate through `labels`.

The ref and native attributes target the notice, which is only present while it asks.

## Placement and keyboard

- The notice stays at the bottom of the window, never locks the page and takes no focus. The script
  adds its height below the page and to `scroll-padding`, so the last line and focused controls
  stay clear of it. Nothing in the page moves when it closes.
- If it would cover more than 55% of the window height, for example at 400% zoom, it sits at the top of the
  page and scrolls away with it. It hides while an on-screen keyboard leaves too little room.
- Tab reaches **Decline**, **Accept** and **Choose by purpose** before the page. The settings are a
  modal dialog. Closing them returns focus to the button that opened them.
- An answer removes the notice with its focused button. The focus moves to the hidden status in its
  place, which reads the result, and Tab continues with the page. In HTML, pass `status` for this.
- Set `--s2g-consent-choices-width` (default `60rem`) to align it with your page and
  `--s2g-consent-choices-layer` (default `10`) for its `z-index`.
- For a page that scrolls inside its own area, put the notice next to that area in a parent with
  `contain: layout`. Pass the scrolling element as `scroller`, or `null` until it exists.

## Why it works this way

- European regulators agree that boxes ticked in advance are not consent. Most of them expect a way
  to refuse wherever there is one to accept, and withdrawal must be as easy as consent. See the
  [EDPB cookie banner report](https://www.edpb.europa.eu/system/files/2023-01/edpb_20230118_report_cookie_banner_taskforce_en.pdf)
  and the [CNIL on misleading banners](https://www.cnil.fr/en/dark-patterns-cookie-banners-cnil-issues-formal-notice-website-publishers).
- In a [study of consent dialogs](https://arxiv.org/abs/2001.02479), removing the refusal from the
  first view raised consent by 22 to 23 percentage points. In
  [field experiments](https://arxiv.org/abs/1909.02638), nudges such as a highlighted **Accept** had a
  large effect. That is why both buttons match.
- [GOV.UK](https://design-system.service.gov.uk/components/cookie-banner/) warns that a fixed banner
  can cover the focused element. The reserved space and the switch to the page flow prevent this.

See the [ferry page](../examples/gallery/heron-ferry.tsx) with a map, stored choices and the footer.
