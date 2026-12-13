// Field validation. Messages say what is wrong and how to fix it
// (WCAG 3.3.1 Error Identification, 3.3.3 Error Suggestion).
//
// Rules:
// - Required fields must be filled in. They cannot be marked "Not applicable".
// - Every other field must be filled in OR marked "Not applicable".
// - Filled-in fields must be in the right format.

import { getPath } from './state.js';
import { sectionDef } from './sectiondefs.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const URL_RE = /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i;

const noun = (def) => def.noun || def.label.toLowerCase();

// Format check only (used while typing and on blur). Empty is not an error here.
export function formatError(def, value) {
  const v = typeof value === 'string' ? value.trim() : value;
  if (!v) return '';
  switch (def.type) {
    case 'text':
      if (def.minLength && v.length < def.minLength) return `${def.label} looks too short. Enter at least ${def.minLength} characters.`;
      if (def.pattern && !def.pattern.test(v)) return def.patternMessage;
      return '';
    case 'email':
      return EMAIL.test(v) ? '' : 'Enter an email address in the format name@example.com.';
    case 'tel': {
      if (!/^[+\d\s()-]+$/.test(v)) return 'Use only numbers, spaces, +, - and brackets in your phone number.';
      const digits = v.replace(/\D/g, '');
      return digits.length >= 7 && digits.length <= 15 ? '' : 'Enter a phone number with 7 to 15 digits, for example 0917 123 4567.';
    }
    case 'url':
      return URL_RE.test(v) ? '' : `Enter a web address for your ${noun(def)}, for example ${def.urlExample || 'example.com'}.`;
    case 'date': {
      const d = new Date(v + 'T00:00:00');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(d.getTime())) return 'Enter a complete date, for example 13 June 2001.';
      if (d > new Date()) return 'The date of birth cannot be in the future.';
      const age = (Date.now() - d.getTime()) / 31557600000;
      if (age < 14 || age > 100) return 'Check the year of your date of birth. The age it gives is outside 14 to 100 years.';
      return '';
    }
    case 'textarea':
      if (def.minLength && v.length < def.minLength) return `Your ${noun(def)} is too short. Write at least ${def.minLength} characters.`;
      return '';
    default:
      return '';
  }
}

// Missing check (used on Next and for completion status).
export function missingError(def) {
  const action = def.type === 'photo' ? 'Add a photo'
    : def.type === 'select' ? `Select your ${noun(def)}`
    : `Enter your ${noun(def)}`;
  return def.required ? `${action}.` : `${action}, or select "Not applicable".`;
}

// Full check of one field against the current state.
export function checkField(def, state) {
  if (!def.required && state.na[def.path]) return '';
  const value = getPath(state, def.path);
  const empty = typeof value === 'string' ? !value.trim() : !value;
  if (empty) return missingError(def);
  return formatError(def, value);
}

// Section check: a section needs at least one entry, or "Not applicable".
export function sectionError(id, state, type) {
  if (state.na['section.' + id]) return '';
  const d = sectionDef(id, type);
  const v = state.sections[id];
  switch (d.kind) {
    case 'custom': return '';
    case 'references':
      return v.length || state.sections.referencesOnRequest ? ''
        : `Add at least one ${d.noun}, select "Available upon request", or select "Not applicable".`;
    case 'statement': {
      const c = state.sections.certification;
      if (!c.statement.trim()) return 'Enter the certification statement.';
      if (!c.place.trim()) return 'Enter the place where you will sign, for example Urdaneta City.';
      if (!c.date) return 'Enter the date of signing.';
      return '';
    }
    default:
      return v.length ? '' : `Add at least one ${d.noun}, or select "Not applicable".`;
  }
}

// Checks one entry before it is saved. Returns [{ key, msg }].
export function entryErrors(def, entry) {
  const errs = [];
  for (const f of def.fields || []) {
    if (f.type === 'dates') {
      const sv = entry.startYear ? Number(entry.startYear) * 12 + Number(entry.startMonth || 1) : null;
      const ev = entry.endYear ? Number(entry.endYear) * 12 + Number(entry.endMonth || 12) : null;
      if (!entry.startYear && !f.optionalStart) errs.push({ key: 'startYear', msg: 'Choose the start year.' });
      if (!entry.present && !entry.endYear && entry.startYear) {
        errs.push({ key: 'endYear', msg: `Choose the end year, or select "${f.presentLabel}".` });
      }
      if (!entry.present && sv && ev && ev < sv) errs.push({ key: 'endYear', msg: 'The end date is earlier than the start date. Check both dates.' });
      continue;
    }
    if (f.type === 'monthyear') continue;
    const v = String(entry[f.key] ?? '').trim();
    if (f.required && !v) {
      errs.push({ key: f.key, msg: f.type === 'select' ? `Select the ${f.label.toLowerCase()}.` : `Enter the ${f.label.toLowerCase()}.` });
      continue;
    }
    if (v && f.type === 'email' && !EMAIL.test(v)) errs.push({ key: f.key, msg: 'Enter an email address in the format name@example.com.' });
    if (v && f.type === 'tel') {
      const digits = v.replace(/\D/g, '');
      if (!/^[+\d\s()-]+$/.test(v) || digits.length < 7 || digits.length > 15) {
        errs.push({ key: f.key, msg: 'Enter a phone number with 7 to 15 digits, for example 0917 123 4567.' });
      }
    }
  }
  if (def.kind === 'references' && !String(entry.phone || '').trim() && !String(entry.email || '').trim()) {
    errs.push({ key: 'phone', msg: 'Enter a phone number or an email address so the employer can contact this person.' });
  }
  return errs;
}

// All problems on a step. Each item: { def?, sectionId?, msg, target } where
// target is the id of the element to focus when the error link is selected.
export function stepErrors(step, state) {
  const type = state.settings.docType || 'resume';
  const out = step.fields
    .map((def) => ({ def, msg: checkField(def, state), target: 'f-' + def.path.replace(/\./g, '-') }))
    .filter((e) => e.msg);
  for (const id of step.sections || []) {
    const msg = sectionError(id, state, type);
    if (msg) out.push({ sectionId: id, msg, target: `sec-${id}-start` });
  }
  return out;
}

export function isStepComplete(step, state) {
  if (step.kind === 'finish') return false;
  return stepErrors(step, state).length === 0;
}
