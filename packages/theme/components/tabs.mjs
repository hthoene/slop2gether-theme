export function tabNavigationTarget(tab, event) {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;

  const tabs = Array.from(tab.parentElement.querySelectorAll(':scope > [role="tab"]:enabled'));
  const index = tabs.indexOf(tab);
  if (index < 0) return;
  if (event.key === 'Home') return tabs[0];
  if (event.key === 'End') return tabs.at(-1);

  const right = tab.ownerDocument.defaultView.getComputedStyle(tab).direction === 'rtl' ? -1 : 1;
  const step = event.key === 'ArrowRight' ? right : -right;
  return tabs[(index + step + tabs.length) % tabs.length];
}
