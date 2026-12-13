// Shared helpers for templates. All user text is escaped before use.
import { ageFrom } from '../steps.js';

export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function multiline(value) {
  return esc(String(value).trim()).replace(/\n/g, '<br>');
}

export const ph = (text) => `<span class="r-placeholder">${esc(text)}</span>`;

export function nameHTML(p) {
  return p.fullName ? esc(p.fullName) : ph('Your Name');
}

// Contact entries as [label, value] pairs.
export function contacts(p) {
  return [
    ['Phone', p.phone],
    ['Email', p.email],
    ['Address', p.address],
    ['LinkedIn', p.linkedin],
    ['Website', p.website]
  ].filter(([, v]) => v);
}

export function formatDate(iso) {
  const d = new Date(iso + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).format(d);
}

// Personal information (Philippine-style CVs) as [label, value] pairs.
export function personalInfo(info) {
  const age = info.birthDate ? ageFrom(info.birthDate) : null;
  return [
    ['Date of birth', info.birthDate && formatDate(info.birthDate)],
    ['Age', age != null && age >= 0 ? String(age) : ''],
    ['Place of birth', info.birthPlace],
    ['Sex', info.sex],
    ['Civil status', info.civilStatus],
    ['Citizenship', info.citizenship],
    ['Religion', info.religion],
    ['Height', info.height],
    ['Weight', info.weight]
  ].filter(([, v]) => v);
}

// Photo: the image, an empty frame while none is added, or nothing when
// the user marked the photo "Not applicable".
export function photoHTML(s, cls = 'r-photo') {
  if (s.personal.photo) {
    const alt = s.personal.fullName ? `Photo of ${esc(s.personal.fullName)}` : 'Photo';
    return `<img class="${cls}" src="${s.personal.photo}" alt="${alt}">`;
  }
  if (s.na['personal.photo']) return '';
  return `<div class="${cls} r-photo-empty" aria-hidden="true"><span>Photo</span></div>`;
}

export function summaryBody(s) {
  return s.summary.text.trim() ? `<p>${multiline(s.summary.text)}</p>` : `<p>${ph('Your summary appears here.')}</p>`;
}

// Whether the summary should be shown (hidden when marked "Not applicable").
export const showSummary = (s) => !s.na['summary.text'];
