// "Clear all" with a confirmation dialog, shared by the dashboard and builder.
import { clearAll } from './state.js';

export function initClear(onCleared) {
  const dialog = document.getElementById('confirm-dialog');
  const open = document.getElementById('clear-btn');
  if (!dialog || !open) return;
  open.addEventListener('click', () => dialog.showModal());
  document.getElementById('confirm-cancel').addEventListener('click', () => dialog.close());
  document.getElementById('confirm-ok').addEventListener('click', () => {
    dialog.close();
    clearAll();
    onCleared?.();
  });
}

// Screen reader announcements through the page's polite live region.
export function announce(msg) {
  const region = document.getElementById('sr-status');
  if (!region) return;
  region.textContent = '';
  setTimeout(() => { region.textContent = msg; }, 50);
}
