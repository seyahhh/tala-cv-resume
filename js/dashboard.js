import { getState, update, subscribe } from './state.js';
import { getSteps, PAPERS, DOC_TYPES, DOC_TYPE_IDS } from './steps.js';
import { stepErrors, isStepComplete } from './validate.js';
import { TEMPLATES, templatesFor, renderTemplate } from './templates/index.js';
import { setDocType } from './doctype.js';
import { initClear, announce } from './clear.js';

const $ = (id) => document.getElementById(id);
const OFFER_KEY = 'tala:tutorial-offer';
const params = new URLSearchParams(location.search);

const DOC_FACTS = {
  resume: ['Usually 1 to 2 pages', 'Skills and experience first', 'Photo optional'],
  'cv-academic': ['No page limit', 'Education and research first', 'Usually no photo'],
  'cv-ph': ['Formal photo', 'Full personal information', 'Signed certification']
};


const type = () => getState().settings.docType;
const steps = () => getSteps(type() || 'resume').filter((s) => s.kind !== 'finish');

const hasContent = (s) =>
  Object.values(s.personal).some(Boolean) || Object.values(s.info).some(Boolean) ||
  s.summary.text.trim() || Object.keys(s.na).length;

/* ---------- Document type chooser ---------- */

function renderDocOptions() {
  const current = type();
  $('doc-options').replaceChildren(...DOC_TYPE_IDS.map((id) => {
    const d = DOC_TYPES[id];
    const label = document.createElement('label');
    label.className = 'doc-card';
    label.innerHTML = `
      <span class="doc-row">
        <input type="radio" name="doctype" value="${id}" ${current === id ? 'checked' : ''} aria-describedby="doc-desc-${id}">
        <span class="doc-name">${d.name}</span>
      </span>
      <span class="doc-desc" id="doc-desc-${id}">${d.short} <strong>Best for:</strong> ${d.best}</span>
      <ul class="doc-facts" aria-hidden="true">${DOC_FACTS[id].map((f) => `<li>${f}</li>`).join('')}</ul>`;
    return label;
  }));
  $('doc-options').querySelectorAll('input').forEach((input) => {
    input.addEventListener('change', () => {
      const msg = setDocType(input.value);
      hideDocError();
      renderGallery();
      announce(msg);
    });
  });
  $('doc-type').classList.toggle('is-unset', !current);
}

function showDocError(text) {
  const err = $('doctype-error');
  err.textContent = text;
  err.hidden = false;
  $('doc-type').classList.add('has-error');
}
function hideDocError() {
  $('doctype-error').hidden = true;
  $('doc-type').classList.remove('has-error');
}

/* ---------- Mini preview + page count ---------- */

let pageCount = 1;
function renderMini(s) {
  const paper = PAPERS[s.settings.paper] || PAPERS.a4;
  const page = $('mini-page');
  page.style.setProperty('--page-w', paper.w);
  page.style.setProperty('--page-h', paper.h);
  page.innerHTML = renderTemplate(s);
  const stage = page.parentElement.parentElement;
  const scale = stage.clientWidth / page.offsetWidth;
  page.style.transform = `scale(${scale})`;
  $('mini-scaler').style.height = `${page.offsetHeight * scale}px`;
  const onePage = parseFloat(getComputedStyle(page).minHeight);
  pageCount = Math.max(1, Math.ceil((page.scrollHeight - 1) / onePage));
}

/* ---------- Overview ---------- */

function renderOverview(s) {
  const list = steps();
  const done = type() ? list.filter((st) => isStepComplete(st, s)).length : 0;
  $('progress').max = list.length;
  $('progress').value = done;
  $('progress-label').textContent = type()
    ? `${done} of ${list.length} sections complete`
    : 'Choose a document type to begin';

  $('fact-template').textContent = type() ? TEMPLATES[s.settings.template]?.meta.name || '' : '–';
  $('fact-paper').textContent = PAPERS[s.settings.paper].label;
  $('fact-length').textContent = pageCount === 1 ? '1 page' : `${pageCount} pages`;

  const started = hasContent(s);
  $('dash-title').textContent = type() ? `Your ${DOC_TYPES[type()].name}` : 'Your document';
  $('continue-label').textContent = started ? 'Continue editing' : 'Start building';
  $('dash-sub').textContent = !type()
    ? 'Choose whether you are making a resume or a CV, then start building.'
    : started ? 'Pick up where you left off. Everything here is from this tab only.'
      : 'Nothing entered yet. Start with your personal details.';
}

/* ---------- Sections list ---------- */

function renderSections(s) {
  if (!type()) {
    const li = document.createElement('li');
    li.className = 'empty-note';
    li.textContent = 'The sections appear after you choose a document type.';
    $('section-list').replaceChildren(li);
    return;
  }
  $('section-list').replaceChildren(...steps().map((step) => {
    const errors = stepErrors(step, s);
    const complete = errors.length === 0;
    const li = document.createElement('li');
    li.className = 'section-item' + (complete ? ' is-done' : '');
    li.innerHTML = `
      <span class="status-dot" aria-hidden="true">${complete ? '✓' : '!'}</span>
      <span class="section-text">
        <span class="section-name">${step.title}</span>
        <span class="section-state">${complete ? 'Complete' : `${errors.length} ${errors.length === 1 ? 'item needs' : 'items need'} attention`}</span>
      </span>
      <a class="btn btn-secondary btn-small" href="build#${step.id}">${complete ? 'Review' : 'Fix'}<span class="visually-hidden"> ${step.title}</span></a>`;
    return li;
  }));
}

/* ---------- Checklist ---------- */

function checklistItems(s) {
  const t = type();
  if (!t) return [{ ok: false, text: 'Choose Resume, Academic CV, or Philippine-style CV.', fix: '#doc-type' }];
  const items = [];
  const p = s.personal;
  const tpl = TEMPLATES[s.settings.template]?.meta;

  // One line per incomplete section, using its first problem.
  for (const step of steps()) {
    const errors = stepErrors(step, s);
    items.push(errors.length
      ? { ok: false, text: `${step.title}: ${errors[0].msg}`, fix: `build#${step.id}` }
      : { ok: true, text: `${step.title} is complete.` });
  }

  const len = s.summary.text.trim().length;
  const summaryStep = steps().find((st) => st.id === 'summary');
  const max = summaryStep.fields.find((f) => f.path === 'summary.text').recommendedMax;
  if (len > max) items.push({ ok: false, text: `Your ${summaryStep.title.toLowerCase()} has ${len} characters. The recommended maximum is ${max}.`, fix: 'build#summary' });

  if (t === 'cv-ph' && !p.photo && !s.na['personal.photo']) {
    items.push({ ok: false, text: 'Philippine-style CVs usually include a formal 2 × 2 photo.', fix: 'build#personal' });
  }
  if (tpl?.photo && !p.photo && !s.na['personal.photo'] && t !== 'cv-ph') {
    items.push({ ok: false, text: `${tpl.name} has a photo area. Add a photo, mark it not applicable, or choose a template without a photo.`, fix: 'build#personal' });
  }
  if (tpl && !tpl.photo && p.photo) {
    items.push({ ok: true, text: `${tpl.name} does not show photos, so your photo is left out.` });
  }
  if (t === 'cv-academic' && p.photo) {
    items.push({ ok: true, text: 'Academic CVs usually leave out the photo unless the institution asks for one.' });
  }
  if (/\d{4,}/.test(p.email.split('@')[0] || '')) {
    items.push({ ok: false, text: 'Your email has many numbers. A name-based address looks more professional.', fix: 'build#personal' });
  }
  return items;
}

function renderChecklist(s) {
  $('checklist').replaceChildren(...checklistItems(s).map((item) => {
    const li = document.createElement('li');
    li.className = 'check-item ' + (item.ok ? 'ok' : 'warn');
    li.innerHTML = `
      <span class="status-dot" aria-hidden="true">${item.ok ? '✓' : '!'}</span>
      <span><span class="visually-hidden">${item.ok ? 'Done: ' : 'To do: '}</span>${item.text}
      ${item.fix ? `<a href="${item.fix}">Fix this</a>` : ''}</span>`;
    return li;
  }));
}

/* ---------- Template gallery ---------- */

function renderGallery() {
  const s = getState();
  const t = type();
  if (!t) {
    $('gallery-title').textContent = 'Formats';
    $('gallery-sub').textContent = 'Choose a document type to see matching formats.';
    $('gallery').replaceChildren();
    return;
  }
  const isCV = t !== 'resume';
  const list = templatesFor(t);
  $('gallery-title').textContent = isCV ? `CV formats (${list.length})` : `Resume formats (${list.length})`;
  $('gallery-sub').textContent = 'Previews use sample details. Switch anytime; your own details carry over.';
  $('gallery').replaceChildren(...list.map((tpl) => {
    const rec = tpl.recommended?.includes(t);
    const label = document.createElement('label');
    label.className = 'gallery-card';
    label.innerHTML = `
      <img class="gallery-img" src="images/templates/${tpl.id}.webp" alt="" width="480" height="679" loading="lazy" decoding="async">
      <span class="gallery-row">
        <input type="radio" name="template" value="${tpl.id}" ${s.settings.template === tpl.id ? 'checked' : ''} aria-describedby="tpl-desc-${tpl.id}">
        <span class="gallery-name">${tpl.name}</span>
      </span>
      <span class="gallery-tags">${rec ? `<span class="badge badge-rec">Recommended<span class="visually-hidden"> for ${DOC_TYPES[t].name}</span></span>` : ''}<span class="badge">${tpl.photo ? 'With photo' : 'No photo'}</span></span>
      <span class="gallery-desc" id="tpl-desc-${tpl.id}">${tpl.photo ? 'Has a photo area. ' : 'No photo. '}Best for ${tpl.best.charAt(0).toLowerCase() + tpl.best.slice(1)}</span>`;
    return label;
  }));
  $('gallery').querySelectorAll('input').forEach((input) => {
    input.addEventListener('change', () => {
      update('settings.template', input.value);
      announce(`Format changed to ${TEMPLATES[input.value].meta.name}.`);
    });
  });
}

/* ---------- Tutorial offer ---------- */

function initOffer() {
  let seen = null;
  try { seen = sessionStorage.getItem(OFFER_KEY); } catch { /* ignore */ }
  const offer = $('tutorial-offer');
  offer.hidden = Boolean(seen);
  $('offer-dismiss').addEventListener('click', () => {
    try { sessionStorage.setItem(OFFER_KEY, 'dismissed'); } catch { /* ignore */ }
    offer.hidden = true;
    announce('Tutorial offer dismissed. You can open the tutorial anytime from the menu.');
    $('dash-title').focus();
  });
}

/* ---------- Init ---------- */

function renderAll() {
  const s = getState();
  renderMini(s);
  renderOverview(s);
  renderSections(s);
  renderChecklist(s);
}

function requireType(e) {
  if (type()) return;
  e.preventDefault();
  showDocError('Choose Resume, Academic CV, or Philippine-style CV to continue.');
  $('doc-type').scrollIntoView({ block: 'center' });
  $('doc-options').querySelector('input').focus();
}

function init() {
  const paper = $('dash-paper');
  paper.replaceChildren(...Object.entries(PAPERS).map(([k, p]) => {
    const o = document.createElement('option');
    o.value = k; o.textContent = p.label;
    return o;
  }));
  paper.value = getState().settings.paper;
  paper.addEventListener('change', () => {
    update('settings.paper', paper.value);
    announce(`Paper size changed to ${PAPERS[paper.value].label}.`);
  });

  $('continue-btn').addEventListener('click', requireType);
  $('action-continue').addEventListener('click', requireType);
  $('action-download').addEventListener('click', requireType);
  $('action-new').addEventListener('click', () => $('confirm-dialog').showModal());

  initClear(() => {
    paper.value = getState().settings.paper;
    renderDocOptions();
    renderGallery();
    renderAll();
    announce('All details were cleared. Choose a document type to start again.');
    $('dash-title').focus();
  });

  subscribe(() => renderAll());
  new ResizeObserver(() => renderAll()).observe(document.querySelector('.mini-stage'));

  initOffer();
  renderDocOptions();
  renderGallery();
  renderAll();

  if (params.get('choose') && !type()) {
    showDocError('Choose a document type before opening the builder.');
    // Wait until the browser has finished jumping to #doc-type, then focus the first choice.
    const focusChoice = () => setTimeout(() => $('doc-options').querySelector('input').focus(), 0);
    if (document.readyState === 'complete') focusChoice(); else window.addEventListener('load', focusChoice, { once: true });
  } else if (params.get('cleared')) {
    announce('All details were cleared. Choose a document type to start again.');
  }
  if (params.toString()) history.replaceState(null, '', location.pathname + location.hash);
}

init();
