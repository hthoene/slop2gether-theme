/** Purposes the visitor has decided on. A missing purpose counts as off and is still open. */
export type ConsentValue = Readonly<Record<string, boolean>>;

export const consentChoicesTexts: { state: (allowed: number, total: number) => string };
export function isConsentPending(purposes: readonly string[], value: ConsentValue): boolean;
export function placeConsentNotice(notice: HTMLElement, scroller?: HTMLElement): () => void;
export function connectConsentChoices(options: {
  notice: HTMLElement;
  dialog: HTMLDialogElement;
  status?: HTMLElement | null;
  value?: ConsentValue;
  scroller?: HTMLElement;
  describe?: (allowed: number, total: number) => string;
  onValueChange: (value: ConsentValue) => void;
}): {
  open: () => void;
  setValue: (value: ConsentValue) => void;
  disconnect: () => void;
};
