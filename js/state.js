import { emptySections } from './sections.js';

// Holds all resume data in memory and mirrors it to sessionStorage.
// sessionStorage is scoped to this tab: it survives a refresh but is
// discarded by the browser when the tab closes. clearAll() wipes it on demand
// (used by "Clear all" now, and automatically after export in a later step).

const KEY = 'tala:v1';

export const defaultState = () => ({
  personal: {
    fullName: '',
    jobTitle: '',
    email: '',
    phone: '',
    address: '',
    linkedin: '',
    website: '',
    photo: '' // resized JPEG data URL, never uploaded anywhere
  },
  // Personal information used by Philippine-style CVs.
  info: {
    birthDate: '',
    birthPlace: '',
    sex: '',
    civilStatus: '',
    citizenship: '',
    religion: '',
    height: '',
    weight: ''
  },
  summary: {
    heading: 'Professional Summary',
    text: ''
  },
  // Repeatable sections (experience, education, skills...). Filled in from the next build step.
  sections: emptySections(),
  settings: {
    docType: '',     // 'resume' | 'cv-academic' | 'cv-ph'; empty until the user chooses
    template: 'ats',
    paper: 'a4'
  },
  // Fields the user marked "Not applicable", keyed by field path.
  na: {},
  meta: {
    step: 0
  }
});

const listeners = new Set();
let state = load();
let saveTimer = null;

function merge(base, saved) {
  if (typeof base !== 'object' || base === null || Array.isArray(base)) {
    return saved ?? base;
  }
  const out = { ...base };
  if (!saved || typeof saved !== 'object') return out;
  for (const k of Object.keys(saved)) {
    out[k] = k in base ? merge(base[k], saved[k]) : saved[k];
  }
  return out;
}

function load() {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? merge(defaultState(), JSON.parse(raw)) : defaultState();
  } catch {
    return defaultState();
  }
}

function save() {
  saveTimer = null;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Quota exceeded or storage disabled: data still lives in memory.
    window.dispatchEvent(new CustomEvent('rb:storage-error'));
  }
}

// Save immediately when leaving the page, so a change made right before
// navigating (for example choosing a document type) is never lost.
export function flush() {
  if (saveTimer) {
    clearTimeout(saveTimer);
    saveTimer = null;
  }
  save();
}
window.addEventListener('pagehide', flush);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });

export function getState() {
  return state;
}

export function getPath(obj, path) {
  return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
}

export function update(path, value) {
  const keys = path.split('.');
  let target = state;
  for (let i = 0; i < keys.length - 1; i++) target = target[keys[i]];
  target[keys[keys.length - 1]] = value;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(save, 250);
  listeners.forEach((fn) => fn(state, path));
}

export function setNA(path, isNA) {
  if (isNA) state.na[path] = true;
  else delete state.na[path];
  clearTimeout(saveTimer);
  saveTimer = setTimeout(save, 250);
  listeners.forEach((fn) => fn(state, 'na.' + path));
}

export function isNA(path) {
  return Boolean(state.na[path]);
}

export function clearAll() {
  clearTimeout(saveTimer);
  try { sessionStorage.removeItem(KEY); } catch { /* ignore */ }
  state = defaultState();
  listeners.forEach((fn) => fn(state, '*'));
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
