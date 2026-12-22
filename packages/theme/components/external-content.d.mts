export function connectExternalContent(
  element: HTMLElement,
  options?: { allowed?: boolean; onAlwaysAllow?: () => void },
): {
  /** Shows the content when true. Removes it when false, even if it was loaded once. */
  setAllowed: (allowed: boolean) => void;
  disconnect: () => void;
};
