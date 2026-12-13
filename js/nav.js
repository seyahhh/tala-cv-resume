// Mobile menu: disclosure button that shows and hides the main navigation.
const toggle = document.querySelector('.menu-toggle');
const nav = document.getElementById(toggle?.getAttribute('aria-controls') || '');

if (toggle && nav) {
  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  };

  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));

  // Close after choosing a link, on Escape, and when tapping outside.
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });
  document.addEventListener('click', (e) => {
    if (!nav.contains(e.target) && !toggle.contains(e.target)) setOpen(false);
  });
  window.matchMedia('(min-width: 861px)').addEventListener('change', () => setOpen(false));
}

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();
