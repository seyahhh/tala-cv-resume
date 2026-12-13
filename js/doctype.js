// Switching between Resume, Academic CV and Philippine-style CV.
// Entered data is kept; only the steps, fields and templates shown change.
import { getState, update } from './state.js';
import { DOC_TYPES, getSteps } from './steps.js';
import { TEMPLATES, defaultTemplateFor } from './templates/index.js';

export const currentType = () => getState().settings.docType;

// Returns a sentence describing what changed, for the live region.
export function setDocType(type) {
  const s = getState();
  const notes = [`You are now making a ${DOC_TYPES[type].name}.`];
  update('settings.docType', type);

  const tpl = TEMPLATES[s.settings.template];
  if (!tpl || !tpl.meta.docTypes.includes(type)) {
    const next = defaultTemplateFor(type);
    update('settings.template', next);
    notes.push(`Template changed to ${TEMPLATES[next].meta.name}.`);
  }

  const heading = getSteps(type).flatMap((st) => st.fields).find((f) => f.path === 'summary.heading');
  if (heading && !heading.options.includes(s.summary.heading)) {
    update('summary.heading', heading.options[0]);
  }

  notes.push('Your entries are kept. Sections that do not apply are hidden, not deleted.');
  return notes.join(' ');
}
