// Slide tutorial. Every slide can be exited; exiting returns the user to
// the page they came from (?from=home|dashboard|build).

const $ = (id) => document.getElementById(id);
const OFFER_KEY = 'tala:tutorial-offer';
const slides = [...document.querySelectorAll('.slide')];
const RETURN = { home: '/', dashboard: 'dashboard', build: 'build' };
const from = new URLSearchParams(location.search).get('from');
const exitHref = RETURN[from] || 'dashboard';
let index = 0;

function markSeen() {
  try { sessionStorage.setItem(OFFER_KEY, 'seen'); } catch { /* ignore */ }
}

function announce(msg) {
  const region = $('sr-status');
  region.textContent = '';
  setTimeout(() => { region.textContent = msg; }, 50);
}

function show(i, moveFocus = true) {
  index = Math.max(0, Math.min(slides.length - 1, i));
  slides.forEach((s, n) => { s.hidden = n !== index; });

  const total = slides.length;
  $('tut-count').textContent = `Slide ${index + 1} of ${total}`;
  $('tut-bar').style.width = `${((index + 1) / total) * 100}%`;
  $('tut-back').disabled = index === 0;
  const last = index === total - 1;
  $('tut-next').hidden = last;
  $('tut-finish').hidden = !last;

  $('dots').querySelectorAll('button').forEach((b, n) => {
    if (n === index) b.setAttribute('aria-current', 'step');
    else b.removeAttribute('aria-current');
  });

  document.title = `${slides[index].dataset.name} – Tutorial – Tala`;
  if (moveFocus) slides[index].querySelector('h2').focus();
}

function init() {
  $('exit-btn').href = exitHref;
  $('exit-btn').addEventListener('click', markSeen);
  $('tut-finish').addEventListener('click', markSeen);

  $('dots').replaceChildren(...slides.map((s, n) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'dot';
    b.setAttribute('aria-label', `Slide ${n + 1}: ${s.dataset.name}`);
    b.addEventListener('click', () => show(n));
    li.append(b);
    return li;
  }));

  $('tut-back').addEventListener('click', () => show(index - 1));
  $('tut-next').addEventListener('click', () => show(index + 1));

  document.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'Escape') {
      markSeen();
      location.href = exitHref;
    } else if (e.key === 'ArrowRight' && index < slides.length - 1) {
      show(index + 1);
    } else if (e.key === 'ArrowLeft' && index > 0) {
      show(index - 1);
    }
  });

  show(0, false);
  announce(`Tutorial, ${slides.length} slides. Use Next and Back to move, or Exit tutorial to leave.`);
}

init();
