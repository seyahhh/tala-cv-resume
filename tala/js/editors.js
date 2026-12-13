// Editors for repeatable sections (experience, education, skills, references...).
//
// Pattern for entry-based sections (HCI: recognition over recall, user control):
//   saved entries are shown as cards with Edit, Move up, Move down, Remove;
//   "Add ..." opens one inline form with "Save entry" and "Cancel";
//   Remove can be undone; only one form is open at a time.

import { getState, update, setNA } from './state.js';
import { sectionDef, entryDates, monthYear, MONTHS } from './sectiondefs.js';
import { entryErrors } from './validate.js';

const CITATION_FIELDS = [{ key: 'text', label: 'Full citation', type: 'textarea', rows: 4, required: true }];

let announce = () => {};
let openEditor = null; // { sectionId, focus() }

export const hasOpenEditor = () => Boolean(openEditor);
export const openEditorInfo = () => openEditor;

function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v == null) continue;
    if (k === 'class') n.className = v;
    else if (k === 'text') n.textContent = v;
    else if (k === 'html') n.innerHTML = v;
    else n.setAttribute(k, v === true ? '' : v);
  }
  n.append(...kids.filter((x) => x != null && x !== false));
  return n;
}

const list = (id) => getState().sections[id];
const setList = (id, arr) => update(`sections.${id}`, arr);
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

/* ============ public: render all section editors of a step ============ */

export function renderSectionEditors(container, ids, type, announceFn) {
  announce = announceFn;
  openEditor = null;
  container.replaceChildren(...ids.map((id) => sectionBlock(id, type)));
}

// Shows or clears the error under a section heading.
export function showSectionError(id, msg) {
  const err = document.getElementById(`sec-${id}-error`);
  if (!err) return;
  err.textContent = msg;
  err.hidden = !msg;
  document.getElementById(`sec-${id}`)?.classList.toggle('has-error', Boolean(msg));
}

/* ============ section block (heading, body, Not applicable) ============ */

function sectionBlock(id, type) {
  const d = sectionDef(id, type);
  const block = el('div', { class: 'sec-editor', id: `sec-${id}`, role: 'group', 'aria-labelledby': `sec-${id}-title` });
  const head = el('div', { class: 'sec-head' },
    el('h2', { id: `sec-${id}-title`, text: d.title }),
    el('span', { class: 'sec-count', id: `sec-${id}-count`, 'aria-hidden': 'true' }));
  const hint = d.hint ? el('p', { class: 'hint', id: `sec-${id}-hint`, text: d.hint }) : null;
  const error = el('p', { class: 'error', id: `sec-${id}-error`, hidden: true });
  const body = el('div', { class: 'sec-body' });
  block.append(...[head, hint, error, body].filter(Boolean));

  const render = () => {
    switch (d.kind) {
      case 'skills': return skillsBody(body, d);
      case 'languages': return languagesBody(body, d);
      case 'statement': return statementBody(body, d);
      case 'citations': return entriesBody(body, { ...d, fields: CITATION_FIELDS }, type);
      default: return entriesBody(body, d, type);
    }
  };
  render();

  if (d.kind !== 'custom') {
    const naKey = 'section.' + id;
    const btn = el('button', { type: 'button', class: 'na-toggle', 'aria-pressed': String(Boolean(getState().na[naKey])) },
      el('span', { class: 'na-box', 'aria-hidden': 'true' }),
      el('span', { text: 'Not applicable' }),
      el('span', { class: 'visually-hidden', text: ` for ${d.title.toLowerCase()}` }));
    const apply = (on) => {
      btn.setAttribute('aria-pressed', String(on));
      block.classList.toggle('is-na', on);
      body.hidden = on;
      if (hint) hint.hidden = on;
    };
    apply(Boolean(getState().na[naKey]));
    btn.addEventListener('click', () => {
      const on = btn.getAttribute('aria-pressed') !== 'true';
      if (on && openEditor?.sectionId === id) openEditor = null;
      setNA(naKey, on);
      apply(on);
      showSectionError(id, '');
      announce(on
        ? `${d.title} marked as not applicable. It will not appear on your document. Your entries are kept.`
        : `${d.title} is available again.`);
    });
    block.append(el('div', { class: 'na-row' }, btn));
  }
  return block;
}

function setCount(id, n, d) {
  const c = document.getElementById(`sec-${id}-count`);
  if (c) c.textContent = n ? plural(n, d.kind === 'custom' ? 'section' : 'entry').replace('entrys', 'entries') : '';
}

/* ============ entry-based sections: cards + inline form ============ */

function cardSummary(d, item) {
  if (d.kind === 'citations') {
    const t = typeof item === 'string' ? item : item.text;
    return { title: t.length > 90 ? t.slice(0, 90) + '…' : t, meta: '' };
  }
  if (d.kind === 'list') return { title: item.name, meta: [item.detail, monthYear(item.whenMonth, item.whenYear) || item.date].filter(Boolean).join(' · ') };
  if (d.kind === 'references') return { title: item.name, meta: [item.position, item.org].filter(Boolean).join(', ') };
  if (d.kind === 'custom') return { title: item.title, meta: item.style === 'Bullet points' ? 'Bullet points' : 'Paragraph' };
  return { title: item.title, meta: [item.level, item.org, entryDates(item)].filter(Boolean).join(' · ') };
}

function entriesBody(body, d, type) {
  const id = d.id;
  const items = list(id);
  body.replaceChildren();

  if (d.kind === 'references') {
    const cb = el('input', { type: 'checkbox', id: `sec-${id}-onrequest`, checked: getState().sections.referencesOnRequest });
    cb.addEventListener('change', () => {
      update('sections.referencesOnRequest', cb.checked);
      showSectionError(id, '');
      announce(cb.checked ? '"Available upon request" will be shown when no references are listed.' : '"Available upon request" turned off.');
    });
    body.append(el('div', { class: 'check-row' }, cb,
      el('label', { for: `sec-${id}-onrequest`, text: 'Show "Available upon request" if I do not list references' })));
  }

  const ol = el('ol', { class: 'entry-list', 'aria-label': `Saved ${d.title.toLowerCase()}` });
  items.forEach((item, i) => ol.append(card(d, item, i, items.length, type, body)));
  const slot = el('div', { class: 'editor-slot' });
  const add = el('button', { type: 'button', class: 'btn btn-secondary add-btn', id: `sec-${id}-start` },
    el('span', { class: 'add-plus', 'aria-hidden': 'true', text: '+' }),
    el('span', { text: items.length ? `${d.add} (another)` : d.add }));
  add.addEventListener('click', () => {
    if (openEditor) { openEditor.focus(); announce('Finish or cancel the entry you are editing first.'); return; }
    openForm(d, type, body, slot, null);
  });
  body.append(...[items.length ? ol : null, slot, add].filter(Boolean));
  if (!items.length) body.prepend(el('p', { class: 'empty-entries', text: `No ${d.noun === 'section' ? 'sections' : 'entries'} yet.` }));
  setCount(id, items.length, d);
}

function card(d, item, i, total, type, body) {
  const { title, meta } = cardSummary(d, item);
  const name = title || `${d.noun} ${i + 1}`;
  const btn = (text, cls, onClick, disabled = false) => {
    const b = el('button', { type: 'button', class: `btn btn-small ${cls}`, disabled },
      el('span', { 'aria-hidden': cls.includes('icon') ? 'true' : false, text }),
      el('span', { class: 'visually-hidden', text: ` ${name}` }));
    b.addEventListener('click', onClick);
    return b;
  };
  const li = el('li', { class: 'entry-card' },
    el('div', { class: 'entry-text' },
      el('p', { class: 'entry-title', text: name }),
      meta ? el('p', { class: 'entry-meta', text: meta }) : null),
    el('div', { class: 'entry-actions' },
      btn('Edit', 'btn-secondary act-edit', () => {
        if (openEditor) { openEditor.focus(); announce('Finish or cancel the entry you are editing first.'); return; }
        openForm(d, type, body, body.querySelector('.editor-slot'), i);
      }),
      btn('↑', 'btn-ghost icon act-up', () => move(d, type, body, i, -1), i === 0),
      btn('↓', 'btn-ghost icon act-down', () => move(d, type, body, i, 1), i === total - 1),
      btn('Remove', 'btn-ghost act-remove', () => remove(d, type, body, i))));
  // Readable names for the arrow buttons
  li.querySelector('.act-up .visually-hidden').textContent = `Move up ${name}`;
  li.querySelector('.act-down .visually-hidden').textContent = `Move down ${name}`;
  return li;
}

function move(d, type, body, i, dir) {
  const arr = [...list(d.id)];
  const j = i + dir;
  [arr[i], arr[j]] = [arr[j], arr[i]];
  setList(d.id, arr);
  entriesBody(body, d, type);
  const cards = body.querySelectorAll('.entry-card');
  const target = cards[j]?.querySelector(dir < 0 ? '.act-up' : '.act-down');
  (target && !target.disabled ? target : cards[j]?.querySelector('.act-edit'))?.focus();
  announce(`Moved ${dir < 0 ? 'up' : 'down'}. Now ${j + 1} of ${arr.length}.`);
}

function remove(d, type, body, i) {
  const arr = [...list(d.id)];
  const [removed] = arr.splice(i, 1);
  setList(d.id, arr);
  entriesBody(body, d, type);
  const name = cardSummary(d, removed).title || d.noun;
  const undo = el('button', { type: 'button', class: 'btn btn-small btn-secondary', text: 'Undo' });
  const bar = el('div', { class: 'undo-bar', role: 'status' }, el('span', { text: `Removed "${name}".` }), undo);
  body.prepend(bar);
  let done = false;
  undo.addEventListener('click', () => {
    if (done) return;
    done = true;
    const cur = [...list(d.id)];
    cur.splice(Math.min(i, cur.length), 0, removed);
    setList(d.id, cur);
    entriesBody(body, d, type);
    body.querySelectorAll('.entry-card')[i]?.querySelector('.act-edit')?.focus();
    announce(`Restored "${name}".`);
  });
  undo.focus();
  setTimeout(() => { if (!done && bar.isConnected) bar.remove(); }, 12000);
}

/* ---------- the inline form ---------- */

const YEAR_NOW = new Date().getFullYear();
const yearOptions = (max) => ['', ...Array.from({ length: max - 1959 }, (_, k) => String(max - k))];

function select(id, options, value, labels) {
  const s = el('select', { id });
  options.forEach((o, k) => s.append(el('option', { value: o, text: labels ? labels[k] : (o || 'Select…') })));
  s.value = value ?? '';
  return s;
}

function openForm(d, type, body, slot, index) {
  const isNew = index == null;
  const raw = isNew ? {} : list(d.id)[index];
  const draft = typeof raw === 'string' ? { text: raw } : structuredClone(raw);
  const p = `ed-${d.id}`;
  const verb = isNew ? d.add : `Edit ${d.noun}`;
  const head = el('h3', { id: `${p}-heading`, tabindex: '-1', text: verb });
  const form = el('div', { class: 'entry-editor', role: 'group', 'aria-labelledby': `${p}-heading` }, head);
  const controls = {};

  for (const f of d.fields) {
    if (f.type === 'dates') { form.append(datesFields(p, f, draft, controls)); continue; }
    if (f.type === 'monthyear') { form.append(monthYearField(p, f, draft, controls)); continue; }
    const id = `${p}-${f.key}`;
    const hintId = `${id}-hint`, errId = `${id}-error`;
    let c;
    if (f.type === 'textarea') { c = el('textarea', { id, rows: f.rows || 4 }); c.value = draft[f.key] || ''; }
    else if (f.type === 'select') c = select(id, f.options, draft[f.key] ?? (f.options[0] === '' ? '' : f.options[0]));
    else { c = el('input', { id, type: f.type === 'tel' ? 'tel' : f.type === 'email' ? 'email' : 'text', autocomplete: 'off' }); c.value = draft[f.key] || ''; }
    c.setAttribute('aria-describedby', [f.hint && hintId, errId].filter(Boolean).join(' '));
    if (f.required) c.setAttribute('aria-required', 'true');
    controls[f.key] = c;
    form.append(el('div', { class: 'field' },
      el('label', { for: id }, f.label + ' ', f.required ? el('span', { class: 'tag-required', text: '(required)' }) : el('span', { class: 'tag-optional', text: '(optional)' })),
      f.hint ? el('p', { class: 'hint', id: hintId, text: f.hint }) : null,
      el('p', { class: 'error', id: errId, hidden: true }),
      c,
      f.example ? el('details', { class: 'example' }, el('summary', { text: 'Show an example' }), el('p', { class: 'pre', text: f.example })) : null));
  }

  const save = el('button', { type: 'button', class: 'btn btn-primary', text: 'Save entry' });
  const cancel = el('button', { type: 'button', class: 'btn btn-secondary', text: 'Cancel' });
  form.append(el('div', { class: 'editor-actions' }, save, cancel));
  slot.replaceChildren(form);
  body.querySelector('.add-btn').hidden = true;
  openEditor = { sectionId: d.id, focus: () => { head.focus(); head.scrollIntoView({ block: 'center' }); } };
  head.focus();

  const read = () => {
    const e = {};
    for (const [k, c] of Object.entries(controls)) e[k] = c.type === 'checkbox' ? c.checked : c.value.trim();
    return e;
  };
  const close = () => {
    openEditor = null;
    slot.replaceChildren();
    body.querySelector('.add-btn').hidden = false;
  };

  save.addEventListener('click', () => {
    const entry = read();
    form.querySelectorAll('.error').forEach((x) => { x.hidden = true; x.textContent = ''; });
    form.querySelectorAll('[aria-invalid]').forEach((x) => x.removeAttribute('aria-invalid'));
    const errs = entryErrors({ ...d, kind: d.kind }, entry);
    if (errs.length) {
      for (const { key, msg } of errs) {
        const errEl = document.getElementById(`${p}-${key}-error`);
        if (errEl) { errEl.textContent = msg; errEl.hidden = false; }
        controls[key]?.setAttribute('aria-invalid', 'true');
      }
      controls[errs[0].key]?.focus();
      announce(`${errs.length === 1 ? 'There is 1 problem' : `There are ${errs.length} problems`} in this entry. ${errs[0].msg}`);
      return;
    }
    const value = d.kind === 'citations' ? entry.text : entry;
    const arr = [...list(d.id)];
    if (isNew) arr.push(value); else arr[index] = value;
    setList(d.id, arr);
    showSectionError(d.id, '');
    close();
    entriesBody(body, d, type);
    const pos = isNew ? arr.length - 1 : index;
    body.querySelectorAll('.entry-card')[pos]?.querySelector('.act-edit')?.focus();
    announce(`${isNew ? 'Added' : 'Updated'} ${d.noun}. ${plural(arr.length, d.noun === 'section' ? 'section' : 'entry').replace('entrys', 'entries')} in ${d.title.toLowerCase()}.`);
  });

  cancel.addEventListener('click', () => {
    close();
    (isNew ? body.querySelector('.add-btn') : body.querySelectorAll('.entry-card')[index]?.querySelector('.act-edit'))?.focus();
    announce('Changes discarded.');
  });

  form.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); cancel.click(); }
  });
}

function datesFields(p, f, draft, controls) {
  const sm = select(`${p}-startMonth`, ['', ...MONTHS.map((_, i) => String(i + 1))], draft.startMonth, ['Month', ...MONTHS]);
  const sy = select(`${p}-startYear`, yearOptions(YEAR_NOW + 6), draft.startYear, ['Year', ...yearOptions(YEAR_NOW + 6).slice(1)]);
  const em = select(`${p}-endMonth`, ['', ...MONTHS.map((_, i) => String(i + 1))], draft.endMonth, ['Month', ...MONTHS]);
  const ey = select(`${p}-endYear`, yearOptions(YEAR_NOW + 6), draft.endYear, ['Year', ...yearOptions(YEAR_NOW + 6).slice(1)]);
  const present = el('input', { type: 'checkbox', id: `${p}-present`, checked: Boolean(draft.present) });
  Object.assign(controls, { startMonth: sm, startYear: sy, endMonth: em, endYear: ey, present });
  sm.setAttribute('aria-label', 'Start month'); sy.setAttribute('aria-label', 'Start year');
  em.setAttribute('aria-label', 'End month'); ey.setAttribute('aria-label', 'End year');
  sy.setAttribute('aria-describedby', `${p}-startYear-error`); ey.setAttribute('aria-describedby', `${p}-endYear-error`);

  const endGroup = el('div', { class: 'date-pair' }, em, ey);
  const sync = () => {
    em.disabled = ey.disabled = present.checked;
    endGroup.classList.toggle('is-disabled', present.checked);
  };
  present.addEventListener('change', sync);
  sync();

  return el('div', { class: 'dates-row' },
    el('fieldset', { class: 'date-field' },
      el('legend', {}, 'Start date ', f.optionalStart ? el('span', { class: 'tag-optional', text: '(optional)' }) : el('span', { class: 'tag-required', text: '(required)' })),
      el('p', { class: 'error', id: `${p}-startYear-error`, hidden: true }),
      el('div', { class: 'date-pair' }, sm, sy)),
    el('fieldset', { class: 'date-field' },
      el('legend', { text: 'End date' }),
      el('p', { class: 'error', id: `${p}-endYear-error`, hidden: true }),
      endGroup,
      el('div', { class: 'check-row' }, present, el('label', { for: `${p}-present`, text: `${f.presentLabel} (shows "Present")` }))),
    el('p', { class: 'hint dates-hint', text: 'The month is optional. Leave it blank to show only the year.' }));
}

function monthYearField(p, f, draft, controls) {
  const m = select(`${p}-whenMonth`, ['', ...MONTHS.map((_, i) => String(i + 1))], draft.whenMonth, ['Month', ...MONTHS]);
  const y = select(`${p}-whenYear`, yearOptions(YEAR_NOW + 1), draft.whenYear, ['Year', ...yearOptions(YEAR_NOW + 1).slice(1)]);
  m.setAttribute('aria-label', `${f.label}, month`); y.setAttribute('aria-label', `${f.label}, year`);
  Object.assign(controls, { whenMonth: m, whenYear: y });
  return el('fieldset', { class: 'date-field' },
    el('legend', {}, f.label + ' ', el('span', { class: 'tag-optional', text: '(optional)' })),
    el('div', { class: 'date-pair' }, m, y));
}

/* ============ skills / interests: chips ============ */

function skillsBody(body, d) {
  const id = d.id;
  const items = list(id);
  const input = el('input', { type: 'text', id: `sec-${id}-start`, autocomplete: 'off', 'aria-describedby': [d.hint && `sec-${id}-hint`, `sec-${id}-error`].filter(Boolean).join(' ') });
  const add = el('button', { type: 'button', class: 'btn btn-secondary', text: d.add });
  const chips = el('ul', { class: 'chips', 'aria-label': `Your ${d.title.toLowerCase()}` });
  items.forEach((name, i) => {
    const x = el('button', { type: 'button', class: 'chip-remove', 'aria-label': `Remove ${name}`, text: '×' });
    x.addEventListener('click', () => {
      const arr = list(id).filter((_, k) => k !== i);
      setList(id, arr);
      skillsBody(body, d);
      const next = body.querySelectorAll('.chip-remove')[Math.min(i, arr.length - 1)];
      (next || body.querySelector('input')).focus();
      announce(`Removed ${name}. ${plural(arr.length, d.noun)} left.`);
    });
    chips.append(el('li', { class: 'chip' }, el('span', { text: name }), x));
  });
  const commit = () => {
    const parts = input.value.split(/[,;\n]/).map((x) => x.trim()).filter(Boolean);
    if (!parts.length) { announce(`Type a ${d.noun} first.`); input.focus(); return; }
    const cur = list(id);
    const lower = cur.map((x) => x.toLowerCase());
    const fresh = parts.filter((x, k) => !lower.includes(x.toLowerCase()) && parts.findIndex((y) => y.toLowerCase() === x.toLowerCase()) === k);
    if (!fresh.length) { announce(`${parts[0]} is already in your list.`); input.select(); return; }
    setList(id, [...cur, ...fresh]);
    showSectionError(id, '');
    skillsBody(body, d);
    body.querySelector('input').focus();
    announce(`Added ${fresh.join(', ')}. ${plural(cur.length + fresh.length, d.noun)}.`);
  };
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); commit(); } });
  add.addEventListener('click', commit);
  body.replaceChildren(
    el('label', { class: 'visually-hidden', for: `sec-${id}-start`, text: `New ${d.noun}` }),
    el('div', { class: 'chip-input' }, input, add),
    items.length ? chips : el('p', { class: 'empty-entries', text: `No ${d.noun}s yet. You can paste several separated by commas.` }));
  setCount(id, items.length, d);
}

/* ============ languages ============ */

function languagesBody(body, d) {
  const id = d.id;
  const items = list(id);
  const name = el('input', { type: 'text', id: `sec-${id}-start`, autocomplete: 'off', 'aria-describedby': `sec-${id}-error` });
  const level = select(`sec-${id}-level`, d.levels, 'Fluent', d.levels);
  const add = el('button', { type: 'button', class: 'btn btn-secondary', text: d.add });
  const chips = el('ul', { class: 'chips', 'aria-label': 'Your languages' });
  items.forEach((l, i) => {
    const x = el('button', { type: 'button', class: 'chip-remove', 'aria-label': `Remove ${l.name}`, text: '×' });
    x.addEventListener('click', () => {
      const arr = list(id).filter((_, k) => k !== i);
      setList(id, arr);
      languagesBody(body, d);
      (body.querySelectorAll('.chip-remove')[Math.min(i, arr.length - 1)] || body.querySelector('input')).focus();
      announce(`Removed ${l.name}.`);
    });
    chips.append(el('li', { class: 'chip' }, el('span', { text: `${l.name} · ${l.level}` }), x));
  });
  const commit = () => {
    const n = name.value.trim();
    if (!n) { announce('Type a language first, for example Filipino.'); name.focus(); return; }
    if (list(id).some((l) => l.name.toLowerCase() === n.toLowerCase())) { announce(`${n} is already in your list.`); name.select(); return; }
    setList(id, [...list(id), { name: n, level: level.value }]);
    showSectionError(id, '');
    languagesBody(body, d);
    body.querySelector('input').focus();
    announce(`Added ${n}, ${level.value}.`);
  };
  name.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); commit(); } });
  add.addEventListener('click', commit);
  body.replaceChildren(
    el('div', { class: 'lang-row' },
      el('div', { class: 'field' }, el('label', { for: `sec-${id}-start`, text: 'Language' }), name),
      el('div', { class: 'field' }, el('label', { for: `sec-${id}-level`, text: 'Level' }), level),
      add),
    items.length ? chips : el('p', { class: 'empty-entries', text: 'No languages yet.' }));
  setCount(id, items.length, d);
}

/* ============ certification statement + signature ============ */

async function signatureImage(file) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error('Choose a JPG, PNG or WebP image of your signature.');
  if (file.size > 5 * 1024 * 1024) throw new Error('Choose an image smaller than 5 MB.');
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 600 / bmp.width);
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
  const ctx = c.getContext('2d');
  ctx.drawImage(bmp, 0, 0, c.width, c.height);
  // Make a white paper background transparent so the signature sits on the line.
  const img = ctx.getImageData(0, 0, c.width, c.height);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = (img.data[i] + img.data[i + 1] + img.data[i + 2]) / 3;
    if (v > 200) img.data[i + 3] = 0;
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL('image/png');
}

function statementBody(body, d) {
  const c = getState().sections.certification;
  const set = (k, v) => update('sections.certification', { ...getState().sections.certification, [k]: v });
  const today = new Date().toISOString().slice(0, 10);
  if (!c.date) set('date', today);

  const field = (id, label, control, hint, req = true) => el('div', { class: 'field' },
    el('label', { for: id }, label + ' ', el('span', { class: req ? 'tag-required' : 'tag-optional', text: req ? '(required)' : '(optional)' })),
    hint ? el('p', { class: 'hint', id: `${id}-hint`, text: hint }) : null,
    control);

  const st = el('textarea', { id: 'sec-certification-start', rows: 3, 'aria-describedby': 'sec-certification-error' });
  st.value = c.statement;
  st.addEventListener('input', () => set('statement', st.value));
  const place = el('input', { type: 'text', id: 'cert-place', autocomplete: 'address-level2', 'aria-describedby': 'cert-place-hint' });
  place.value = c.place;
  place.addEventListener('input', () => set('place', place.value));
  const date = el('input', { type: 'date', id: 'cert-date' });
  date.value = getState().sections.certification.date;
  date.addEventListener('change', () => set('date', date.value));

  const file = el('input', { type: 'file', id: 'cert-sign', accept: 'image/jpeg,image/png,image/webp', 'aria-describedby': 'cert-sign-hint cert-sign-error' });
  const err = el('p', { class: 'error', id: 'cert-sign-error', hidden: true });
  const preview = el('img', { class: 'sig-preview', alt: 'Your uploaded signature' });
  const removeBtn = el('button', { type: 'button', class: 'btn btn-small btn-secondary', text: 'Remove signature' });
  const current = el('div', { class: 'photo-current' }, preview, removeBtn);
  const sync = () => {
    const sig = getState().sections.certification.signature;
    current.hidden = !sig;
    if (sig) preview.src = sig;
  };
  file.addEventListener('change', async () => {
    const f = file.files?.[0];
    if (!f) return;
    try {
      set('signature', await signatureImage(f));
      err.hidden = true;
      sync();
      announce('Signature added.');
    } catch (e) { err.textContent = e.message; err.hidden = false; announce(e.message); }
    file.value = '';
  });
  removeBtn.addEventListener('click', () => { set('signature', ''); sync(); file.focus(); announce('Signature removed.'); });
  sync();

  body.replaceChildren(
    field('sec-certification-start', 'Statement', st, null),
    el('div', { class: 'two-col' },
      field('cert-place', 'Place of signing', place, 'City or municipality, for example Urdaneta City.'),
      field('cert-date', 'Date of signing', date, null)),
    el('div', { class: 'field' },
      el('label', { for: 'cert-sign' }, 'Signature ', el('span', { class: 'tag-optional', text: '(optional)' })),
      el('p', { class: 'hint', id: 'cert-sign-hint', text: 'Upload a clear photo of your signature on white paper. The white background is removed automatically. You can also sign by hand after printing.' }),
      err, file, current));
}
