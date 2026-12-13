import { getState, update, subscribe, flush } from './state.js';
import { getSteps, PAPERS, DOC_TYPES } from './steps.js';
import { renderForm, showFieldError } from './form.js';
import { stepErrors, isStepComplete } from './validate.js';
import { renderSectionEditors, showSectionError, hasOpenEditor, openEditorInfo } from './editors.js';
import { initPreview, renderPreview, applyPaper } from './preview.js';
import { templatesFor, TEMPLATES } from './templates/index.js';
import { initClear, announce } from './clear.js';
import { initExport, exportDocument } from './export.js';

const $ = (id) => document.getElementById(id);

// A document type must be chosen first (on the dashboard).
const DOC_TYPE = getState().settings.docType;
if (!DOC_TYPE) location.replace('dashboard?choose=1#doc-type');
const STEPS = getSteps(DOC_TYPE || 'resume');
const DOC_NAME = DOC_TYPES[DOC_TYPE || 'resume'].name;

// Open the step named in the URL (#summary), else the last step used.
function stepFromHash() {
  const i = STEPS.findIndex((s) => '#' + s.id === location.hash);
  return i >= 0 ? i : -1;
}
let current = stepFromHash();
if (current < 0) current = Math.min(getState().meta.step || 0, STEPS.length - 1);

/* ---------- Stepper ---------- */

function renderStepper() {
  const state = getState();
  $('stepper').replaceChildren(...STEPS.map((step, i) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'step-link';
    const done = isStepComplete(step, state);
    if (i === current) btn.setAttribute('aria-current', 'step');
    if (done) btn.classList.add('is-done');
    btn.innerHTML = `
      <span class="step-num" aria-hidden="true">${done && i !== current ? '✓' : i + 1}</span>
      <span class="step-label">${step.title}</span>
      <span class="visually-hidden">${step.kind === 'finish' ? '' : done ? ', complete' : ', not complete'}</span>`;
    btn.addEventListener('click', () => leaveStepThen(() => goTo(i)));
    li.append(btn);
    return li;
  }));
}

/* ---------- Step panel ---------- */

function renderStep(moveFocus) {
  const step = STEPS[current];
  $('step-count').textContent = `Step ${current + 1} of ${STEPS.length}`;
  $('step-heading').textContent = step.title;
  $('step-intro').textContent = step.intro;
  $('error-summary').hidden = true;
  $('save-status').textContent = '';

  renderForm($('step-form'), step.fields, getState(), (path, value) => update(path, value), announce);
  renderSectionEditors($('step-sections'), step.sections, DOC_TYPE, announce);
  $('finish-panel').hidden = step.kind !== 'finish';
  if (step.kind === 'finish') renderFinish();

  $('back-btn').hidden = current === 0;
  $('save-btn').hidden = step.kind === 'finish';
  const next = STEPS[current + 1];
  $('next-btn').hidden = !next;
  if (next) $('next-btn').textContent = `Next: ${next.title}`;
  $('done-btn').hidden = Boolean(next);

  renderStepper();
  document.title = `${step.title} – ${DOC_NAME} – Tala`;
  history.replaceState(null, '', '#' + step.id);
  if (moveFocus) $('step-heading').focus();
}

function goTo(index) {
  if (index < 0 || index >= STEPS.length) return;
  current = index;
  update('meta.step', index);
  renderStep(true);
  setView('edit');
}

// An entry form left open would lose its text; ask the user to finish it first.
function leaveStepThen(action) {
  if (!hasOpenEditor()) return action();
  showErrors([{ msg: 'You have an entry that is not saved yet. Select "Save entry" or "Cancel" first.', target: null, editor: true }]);
}

/* ---------- Errors and saving ---------- */

function showErrors(errors) {
  $('error-summary-title').textContent =
    errors.length === 1 ? 'There is 1 problem to fix' : `There are ${errors.length} problems to fix`;
  $('error-summary-list').replaceChildren(...errors.map((e) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = e.target ? '#' + e.target : '#step-heading';
    a.textContent = e.msg;
    a.addEventListener('click', (ev) => {
      ev.preventDefault();
      if (e.editor) return openEditorInfo()?.focus();
      const t = $(e.target);
      t?.focus();
      t?.scrollIntoView({ block: 'center' });
    });
    li.append(a);
    return li;
  }));
  $('error-summary').hidden = false;
  $('error-summary').focus();
}

function validateStep() {
  const step = STEPS[current];
  if (hasOpenEditor()) {
    showErrors([{ msg: 'You have an entry that is not saved yet. Select "Save entry" or "Cancel" first.', editor: true }]);
    return false;
  }
  const errors = stepErrors(step, getState());
  step.fields.forEach((def) => showFieldError(def, errors.find((e) => e.def === def)?.msg || ''));
  (step.sections || []).forEach((id) => showSectionError(id, errors.find((e) => e.sectionId === id)?.msg || ''));
  if (!errors.length) { $('error-summary').hidden = true; return true; }
  showErrors(errors);
  return false;
}

function saveStep() {
  if (!validateStep()) return false;
  flush();
  const time = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const msg = `Saved at ${time}. ${STEPS[current].title} is complete.`;
  $('save-status').textContent = msg;
  announce(msg);
  renderStepper();
  return true;
}

/* ---------- Finish step ---------- */

function renderFinish() {
  const state = getState();
  const rows = STEPS.filter((s) => s.kind !== 'finish').map((s, i) => {
    const errs = stepErrors(s, state);
    const ok = errs.length === 0;
    const idx = STEPS.indexOf(s);
    return `
      <li class="review-item ${ok ? 'is-done' : ''}">
        <span class="status-dot" aria-hidden="true">${ok ? '✓' : '!'}</span>
        <span class="review-text"><span class="review-name">${s.title}</span>
          <span class="review-state">${ok ? 'Complete' : errs[0].msg}</span></span>
        <button type="button" class="btn btn-secondary btn-small" data-goto="${idx}">${ok ? 'Review' : 'Fix'}<span class="visually-hidden"> ${s.title}</span></button>
      </li>`;
  }).join('');
  $('review-list').innerHTML = rows;
  $('review-list').querySelectorAll('[data-goto]').forEach((b) => b.addEventListener('click', () => goTo(Number(b.dataset.goto))));
  const left = STEPS.filter((s) => s.kind !== 'finish' && !isStepComplete(s, state)).length;
  $('review-summary').textContent = left
    ? `${left} ${left === 1 ? 'step needs' : 'steps need'} attention. You can still download, but your document may be missing details.`
    : `Every step is complete. Your ${DOC_NAME.toLowerCase()} is ready to download.`;
}

/* ---------- Small-screen view toggle ---------- */

function setView(view) {
  document.body.dataset.view = view;
  document.querySelectorAll('.view-toggle [data-view]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.view === view));
  });
}

/* ---------- Init ---------- */

function init() {
  const state = getState();
  if (!DOC_TYPE) return;
  $('doc-name').textContent = DOC_NAME;

  const paperSelect = $('paper-select');
  paperSelect.replaceChildren(...Object.entries(PAPERS).map(([key, p]) => {
    const o = document.createElement('option');
    o.value = key;
    o.textContent = p.label;
    return o;
  }));
  paperSelect.value = state.settings.paper;
  paperSelect.addEventListener('change', () => {
    update('settings.paper', paperSelect.value);
    applyPaper(paperSelect.value);
    announce(`Paper size changed to ${PAPERS[paperSelect.value].label}.`);
  });

  // Format switcher: recommended formats first, then the rest.
  const tplSelect = $('template-select');
  const list = templatesFor(DOC_TYPE);
  const group = (label, items) => {
    if (!items.length) return null;
    const g = document.createElement('optgroup');
    g.label = label;
    g.append(...items.map((t) => { const o = document.createElement('option'); o.value = t.id; o.textContent = t.name; return o; }));
    return g;
  };
  tplSelect.replaceChildren(...[
    group('Recommended', list.filter((t) => t.recommended?.includes(DOC_TYPE))),
    group('More formats', list.filter((t) => !t.recommended?.includes(DOC_TYPE)))
  ].filter(Boolean));
  tplSelect.value = list.some((t) => t.id === state.settings.template) ? state.settings.template : list[0].id;
  tplSelect.addEventListener('change', () => {
    update('settings.template', tplSelect.value);
    announce(`Format changed to ${TEMPLATES[tplSelect.value].meta.name}.`);
  });

  initPreview(state, (pages) => {
    const note = $('page-note');
    note.hidden = pages <= 1;
    note.textContent = `This document is ${pages} pages long on this paper size.`;
  });

  subscribe((s, path) => {
    renderPreview(s);
    if (path === '*' || path.startsWith('meta')) return;
    renderStepper(); // refresh completion ticks without rebuilding the form
    if (STEPS[current].kind === 'finish') renderFinish();
    $('save-status').textContent = '';
  });

  $('back-btn').addEventListener('click', () => leaveStepThen(() => goTo(current - 1)));
  $('save-btn').addEventListener('click', saveStep);
  $('next-btn').addEventListener('click', () => { if (saveStep()) goTo(current + 1); });

  document.querySelectorAll('.view-toggle [data-view]').forEach((b) => {
    b.addEventListener('click', () => setView(b.dataset.view));
  });

  window.addEventListener('hashchange', () => {
    const i = stepFromHash();
    if (i >= 0 && i !== current) goTo(i);
  });

  // Export buttons: preview toolbar and Finish step.
  initExport({ steps: STEPS, goTo, docName: DOC_NAME });
  document.querySelectorAll('[data-export]').forEach((b) => {
    b.addEventListener('click', () => leaveStepThen(() => exportDocument(b.dataset.export)));
  });

  // Clearing also clears the document type, so the user chooses again on the dashboard.
  initClear(() => location.replace('dashboard?cleared=1'));

  window.addEventListener('rb:storage-error', () => {
    announce('Your browser could not keep a backup of this session. Do not refresh the page until you download your document.');
  });

  renderStep(false);
}

init();
