import { getPath, getState, setNA, isNA } from './state.js';
import { formatError, checkField } from './validate.js';

export const fieldId = (path) => 'f-' + path.replace(/\./g, '-');

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v == null) continue;
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else node.setAttribute(k, v === true ? '' : v);
  }
  node.append(...children.filter(Boolean));
  return node;
}

// Sets or clears the error state of one field.
export function showFieldError(def, message) {
  const id = fieldId(def.path);
  const control = document.getElementById(id);
  const err = document.getElementById(id + '-error');
  if (!control || !err) return;
  err.textContent = message;
  err.hidden = !message;
  control.setAttribute('aria-invalid', message ? 'true' : 'false');
  control.closest('.field')?.classList.toggle('has-error', Boolean(message));
}

// Builds every field of a step inside the form element.
export function renderForm(form, fields, state, onChange, announce) {
  form.replaceChildren(...fields.map((def) => buildField(def, getPath(state, def.path), onChange, announce)));
}

// "Not applicable" toggle for fields that are not required.
// A toggle button (aria-pressed) whose accessible name includes the field name.
function naToggle(def, control, onChange, announce, extraOnToggle) {
  if (def.required || (def.type === 'select' && !def.options.includes(''))) return null;
  const wrap = el('div', { class: 'na-row' });
  const btn = el('button', { type: 'button', class: 'na-toggle', 'aria-pressed': 'false' },
    el('span', { class: 'na-box', 'aria-hidden': 'true' }),
    el('span', { text: 'Not applicable' }),
    el('span', { class: 'visually-hidden', text: ` for ${def.noun || def.label.toLowerCase()}` }));
  wrap.append(btn);

  let stash = '';
  const apply = (on) => {
    btn.setAttribute('aria-pressed', String(on));
    control.disabled = on;
    control.closest('.field').classList.toggle('is-na', on);
  };
  apply(isNA(def.path));

  btn.addEventListener('click', () => {
    const on = btn.getAttribute('aria-pressed') !== 'true';
    if (on) {
      stash = getPath(getState(), def.path) || '';
      if (control.type !== 'file') control.value = '';
      onChange(def.path, '');
    } else if (stash) {
      if (control.type !== 'file') control.value = stash;
      onChange(def.path, stash);
    }
    setNA(def.path, on);
    apply(on);
    showFieldError(def, on ? '' : formatError(def, stash));
    extraOnToggle?.(on, stash);
    announce(on
      ? `${def.label} marked as not applicable. It will not appear on your resume.`
      : `${def.label} is available again.`);
    if (!on) control.focus();
  });
  return wrap;
}

function buildField(def, value, onChange, announce) {
  const id = fieldId(def.path);
  const hintId = id + '-hint';
  const errId = id + '-error';
  const wrap = el('div', { class: 'field' });

  const label = el('label', { for: id }, def.label + ' ',
    def.required ? el('span', { class: 'tag-required', text: '(required)' }) : null);
  const hint = def.hint ? el('p', { class: 'hint', id: hintId, text: def.hint }) : null;
  const error = el('p', { class: 'error', id: errId, hidden: true });
  const describedBy = [def.hint && hintId, errId].filter(Boolean).join(' ');

  if (def.type === 'photo') return buildPhoto(def, value, onChange, announce, { wrap, label, hint, error, id, describedBy });

  let control;
  if (def.type === 'textarea') {
    control = el('textarea', { id, rows: def.rows || 5, 'aria-describedby': describedBy });
    control.value = value || '';
  } else if (def.type === 'select') {
    control = el('select', { id, 'aria-describedby': describedBy },
      ...def.options.map((o) => el('option', { value: o, text: o || 'Select…' })));
    control.value = value;
  } else {
    control = el('input', {
      id,
      type: def.type,
      autocomplete: def.autocomplete || 'off',
      inputmode: def.inputmode,
      spellcheck: def.type === 'text' ? 'true' : 'false',
      'aria-describedby': describedBy,
      'aria-required': def.required ? 'true' : false,
      max: def.type === 'date' ? new Date().toISOString().slice(0, 10) : false
    });
    control.value = value || '';
  }

  let touched = false;
  control.addEventListener(def.type === 'select' ? 'change' : 'input', () => {
    onChange(def.path, control.value);
    // Once an error is visible, update it as the user types so it clears when fixed.
    if (touched || wrap.classList.contains('has-error')) {
      showFieldError(def, control.value.trim() ? formatError(def, control.value) : '');
    }
    if (counter) updateCounter();
  });
  control.addEventListener('blur', () => {
    if (control.value.trim()) touched = true;
    if (!touched) return;
    // Wrong format shows on blur; a required field emptied after typing shows as missing.
    const msg = control.value.trim()
      ? formatError(def, control.value)
      : (def.required ? checkField(def, getState()) : '');
    showFieldError(def, msg);
  });

  // Character counter for long text (informative, never blocks typing).
  let counter = null;
  let wasOver = false;
  const updateCounter = () => {
    const n = control.value.length;
    const over = n > def.recommendedMax;
    counter.textContent = `${n} characters. Recommended: up to ${def.recommendedMax}.`;
    counter.classList.toggle('over', over);
    if (over !== wasOver) {
      announce(over ? 'Your summary is longer than recommended.' : 'Your summary is within the recommended length.');
      wasOver = over;
    }
  };
  if (def.recommendedMax) {
    counter = el('p', { class: 'counter', id: id + '-count' });
    control.setAttribute('aria-describedby', describedBy + ' ' + id + '-count');
    wasOver = (value || '').length > def.recommendedMax;
    updateCounter();
  }

  const example = def.example
    ? el('details', { class: 'example' }, el('summary', { text: 'Show an example' }), el('p', { text: def.example }))
    : null;

  wrap.append(...[label, hint, error, control, counter, example].filter(Boolean));
  const na = naToggle(def, control, onChange, announce, () => { if (counter) updateCounter(); });
  if (na) wrap.append(na);
  return wrap;
}

// Photo: resized in the browser to keep it small; never leaves the device.
async function resizePhoto(file) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error('This file type is not supported. Choose a JPG, PNG or WebP image.');
  if (file.size > 10 * 1024 * 1024) throw new Error('This image is too large. Choose an image smaller than 10 MB.');
  const bitmap = await createImageBitmap(file);
  if (Math.min(bitmap.width, bitmap.height) < 200) {
    throw new Error('This image is too small and will look blurry. Choose an image at least 200 × 200 pixels.');
  }
  const scale = Math.min(1, 600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  return canvas.toDataURL('image/jpeg', 0.85);
}

function buildPhoto(def, value, onChange, announce, parts) {
  const { wrap, label, hint, error, id, describedBy } = parts;
  wrap.classList.add('field-photo');

  const input = el('input', { id, type: 'file', accept: 'image/jpeg,image/png,image/webp', 'aria-describedby': describedBy });
  const thumb = el('img', { class: 'photo-thumb', alt: 'Your uploaded photo' });
  const remove = el('button', { type: 'button', class: 'btn btn-secondary btn-small', text: 'Remove photo' });
  const current = el('div', { class: 'photo-current' }, thumb, remove);

  const sync = (src) => {
    current.hidden = !src;
    if (src) thumb.src = src; else thumb.removeAttribute('src');
  };
  sync(value);

  input.addEventListener('change', async () => {
    const file = input.files?.[0];
    if (!file) return;
    try {
      const data = await resizePhoto(file);
      showFieldError(def, '');
      onChange(def.path, data);
      sync(data);
      announce('Photo added.');
    } catch (e) {
      showFieldError(def, e.message);
      announce(e.message);
    }
    input.value = '';
  });

  remove.addEventListener('click', () => {
    onChange(def.path, '');
    sync('');
    announce('Photo removed.');
    input.focus();
  });

  wrap.append(...[label, hint, error, input, current].filter(Boolean));
  const na = naToggle(def, input, onChange, announce, (on, stash) => sync(on ? '' : stash));
  if (na) wrap.append(na);
  return wrap;
}
