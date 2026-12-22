export function toolbarNavigationTarget(button, event) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const bar = button.closest('[role="toolbar"]');
  if (!bar) return;
  const vertical = bar.getAttribute('aria-orientation') === 'vertical';
  const previous = vertical ? 'ArrowUp' : 'ArrowLeft';
  const next = vertical ? 'ArrowDown' : 'ArrowRight';
  if (![previous, next, 'Home', 'End'].includes(event.key)) return;

  const buttons = Array.from(bar.querySelectorAll('button'));
  const available = (item) => item.matches(':enabled:not([aria-disabled="true"])');
  if (event.key === 'Home') return buttons.find(available);
  if (event.key === 'End') return buttons.reverse().find(available);

  const rtl = !vertical && bar.ownerDocument.defaultView.getComputedStyle(bar).direction === 'rtl';
  if ((event.key === previous) !== rtl) buttons.reverse();
  const start = buttons.indexOf(button) + 1;
  return buttons.slice(start).find(available) ?? buttons.find(available);
}
