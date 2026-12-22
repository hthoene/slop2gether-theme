'use client';

import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  isConsentPending,
  placeConsentNotice,
  type ConsentValue,
} from '@slop2gether/theme/components/consent-choices.mjs';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { Dialog } from './dialog.js';
import { SettingRow } from './setting-row.js';
import { Switch } from './switch.js';
import { useTexts } from './language.js';

export { isConsentPending } from '@slop2gether/theme/components/consent-choices.mjs';
export type { ConsentValue } from '@slop2gether/theme/components/consent-choices.mjs';

export type ConsentPurpose = {
  id: string;
  label: string;
  description: string;
};

export const consentChoicesTexts = {
  decline: 'Decline',
  accept: 'Accept',
  choose: 'Choose by purpose',
  settings: 'Privacy choices',
  declineAll: 'Decline all',
  acceptAll: 'Accept all',
  done: 'Done',
  state: (allowed: number, total: number) =>
    allowed ? `${allowed} of ${total} allowed` : 'Everything optional is off',
};

export type ConsentChoicesLabels = typeof consentChoicesTexts;

export type ConsentChoicesProps = Omit<ControlProps<'section'>, 'aria-labelledby'> & {
  heading: ReactNode;
  headingAs?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  purposes: readonly ConsentPurpose[];
  value: ConsentValue;
  onValueChange: (value: ConsentValue) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  settingsDescription?: ReactNode;
  scroller?: HTMLElement | null;
  labels?: Partial<ConsentChoicesLabels>;
};

type SettingsProps = Pick<
  ConsentChoicesProps,
  'purposes' | 'value' | 'onValueChange' | 'open' | 'onOpenChange' | 'settingsDescription'
> & {
  labels: ConsentChoicesLabels;
  state: string;
  onDecide: (allowed: (id: string) => boolean) => void;
};

function ConsentSettings(props: SettingsProps) {
  const { purposes, value, onValueChange, open, onOpenChange, labels, state, onDecide } = props;
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();

  useEffect(() => {
    if (!open) dialog.current?.close();
    else if (!dialog.current?.open) dialog.current?.showModal();
  }, [open]);

  return (
    <Dialog
      ref={dialog}
      className="s2g-consent-settings"
      stickyActions
      aria-labelledby={title}
      onClose={() => onOpenChange(false)}
    >
      <div className="s2g-dialog-body">
        <h2 className="s2g-dialog-title" id={title}>
          {labels.settings}
        </h2>
        {props.settingsDescription && (
          <p className="s2g-dialog-description">{props.settingsDescription}</p>
        )}
        <p role="status" data-state="">
          {state}
        </p>
        {purposes.map(({ id, label, description }) => (
          <SettingRow key={id} label={label} description={description}>
            <Switch
              checked={value[id] === true}
              onChange={(event) => onValueChange({ ...value, [id]: event.currentTarget.checked })}
            />
          </SettingRow>
        ))}
      </div>
      <div className="s2g-dialog-actions">
        <Button onClick={() => onDecide(() => false)}>{labels.declineAll}</Button>
        <Button onClick={() => onDecide(() => true)}>{labels.acceptAll}</Button>
        <Button
          variant="primary"
          onClick={() => {
            const ids = purposes.map(({ id }) => id);
            if (isConsentPending(ids, value)) onDecide((id) => value[id] === true);
            dialog.current?.close();
          }}
        >
          {labels.done}
        </Button>
      </div>
    </Dialog>
  );
}

export const ConsentChoices = forwardRef<HTMLElement, ConsentChoicesProps>(function ConsentChoices(
  {
    heading,
    headingAs: Heading = 'h2',
    purposes,
    value,
    onValueChange,
    open,
    onOpenChange,
    settingsDescription,
    scroller,
    labels: customLabels,
    className,
    children,
    ...props
  },
  ref,
) {
  const notice = useRef<HTMLElement>(null);
  const status = useRef<HTMLParagraphElement>(null);
  const [answered, setAnswered] = useState(false);
  const title = useId();
  const labels = useTexts('ConsentChoices', consentChoicesTexts, customLabels);
  const ids = purposes.map(({ id }) => id);
  const pending = isConsentPending(ids, value);
  const state = labels.state(ids.filter((id) => value[id] === true).length, ids.length);

  useImperativeHandle(ref, () => notice.current as HTMLElement, [pending]);
  useLayoutEffect(() => {
    if (pending && notice.current && scroller !== null) {
      return placeConsentNotice(notice.current, scroller);
    }
  }, [pending, scroller]);

  function decide(allowed: (id: string) => boolean) {
    onValueChange({ ...value, ...Object.fromEntries(ids.map((id) => [id, allowed(id)])) });
  }

  function answer(allowed: boolean) {
    setAnswered(true);
    // The notice disappears with the focused button. Focus the empty status before it speaks.
    status.current?.focus({ preventScroll: true });
    decide(() => allowed);
  }

  return (
    <>
      {pending && (
        <section
          {...props}
          ref={notice}
          aria-labelledby={title}
          className={classes('s2g-consent-choices', className)}
        >
          <div>
            <div data-text="">
              <Heading id={title}>{heading}</Heading>
              {children}
            </div>
            <div data-actions="">
              <Button onClick={() => answer(false)}>{labels.decline}</Button>
              <Button onClick={() => answer(true)}>{labels.accept}</Button>
              <Button aria-haspopup="dialog" onClick={() => onOpenChange(true)}>
                {labels.choose}
              </Button>
            </div>
          </div>
        </section>
      )}
      <p ref={status} className="s2g-consent-status" role="status" tabIndex={-1}>
        {answered && !pending && !open && state}
      </p>
      <ConsentSettings
        {...{ purposes, value, onValueChange, open, settingsDescription, labels, state }}
        onOpenChange={(next) => {
          onOpenChange(next);
          // The button that opened the settings can be gone together with the notice.
          if (document.activeElement === document.body) {
            status.current?.focus({ preventScroll: true });
          }
        }}
        onDecide={decide}
      />
    </>
  );
});
