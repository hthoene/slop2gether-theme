export function toolbarNavigationTarget(
  button: HTMLButtonElement,
  event: Pick<KeyboardEvent, 'key' | 'altKey' | 'ctrlKey' | 'metaKey' | 'shiftKey'>,
): HTMLButtonElement | undefined;
