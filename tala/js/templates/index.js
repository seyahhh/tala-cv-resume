// Template registry: ten resume formats and ten CV formats, all drawn by engine.js.
import { CATALOG } from './catalog.js';
import { renderWith } from './engine.js';
import { fieldPaths, DOC_TYPES } from '../steps.js';
import { ORDER } from '../sections.js';

export const TEMPLATES = Object.fromEntries(CATALOG.map((cfg) => [cfg.id, {
  meta: { ...cfg, photo: cfg.photo !== 'none' && !cfg.photoOptional },
  render: (state) => renderWith(cfg, state)
}]));

export const TEMPLATE_CATALOG = CATALOG.map((c) => TEMPLATES[c.id].meta);

// Templates for a document type, recommended ones first.
export const templatesFor = (docType) => {
  const t = docType || 'resume';
  const list = TEMPLATE_CATALOG.filter((x) => x.docTypes.includes(t));
  return [...list.filter((x) => x.recommended?.includes(t)), ...list.filter((x) => !x.recommended?.includes(t))];
};

export function defaultTemplateFor(docType) {
  return DOC_TYPES[docType]?.defaultTemplate || 'ats';
}

// A copy of the state with only what belongs to the current document type,
// so data entered for another type never appears on the page.
function visibleState(state) {
  const type = state.settings.docType || 'resume';
  const keep = fieldPaths(type);
  const copy = structuredClone(state);
  for (const group of ['personal', 'info', 'summary']) {
    for (const key of Object.keys(copy[group])) {
      const path = `${group}.${key}`;
      if (path === 'summary.heading') continue;
      if (!keep.has(path)) copy[group][key] = '';
    }
  }
  const allowed = new Set([...ORDER[type], 'custom']);
  for (const key of Object.keys(copy.sections)) {
    if (Array.isArray(copy.sections[key]) && !allowed.has(key)) copy.sections[key] = [];
  }
  return copy;
}

export function renderTemplate(state) {
  const tpl = TEMPLATES[state.settings.template];
  const type = state.settings.docType || 'resume';
  const usable = tpl && tpl.meta.docTypes.includes(type) ? tpl : TEMPLATES[defaultTemplateFor(type)];
  return usable.render(visibleState(state));
}
