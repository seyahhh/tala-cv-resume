// The formats. Ten for resumes, ten for CVs.
// Each entry is a configuration for engine.js; colors that carry text were
// checked for at least 4.5:1 contrast against their background.

const RESUME = ['resume'];
const CV = ['cv-academic', 'cv-ph'];

export const CATALOG = [
  /* ======================= RESUMES ======================= */
  {
    id: 'ats', name: 'Plain ATS', docTypes: RESUME, recommended: ['resume'],
    best: 'Online applications screened by software.',
    layout: 'single', header: 'center', photo: 'none', heading: 'rule', contact: 'inline', skills: 'inline',
    dates: 'right', fonts: { head: 'times', body: 'times' }, size: 11,
    vars: { accent: '#111111', ink: '#111111', muted: '#333333' }
  },
  {
    id: 'classic', name: 'Classic professional', docTypes: RESUME,
    best: 'Accounting, finance, and office roles that value a clean, traditional look.',
    layout: 'single', header: 'center', photo: 'none', heading: 'spaced', contact: 'icons', skills: 'columns',
    dates: 'below', fonts: { head: 'montserrat', body: 'montserrat' }, size: 10,
    vars: { accent: '#2b2b2b', ink: '#2b2b2b', muted: '#5a5a5a', line: '#2b2b2b' }
  },
  {
    id: 'timeline', name: 'Timeline', docTypes: RESUME,
    best: 'Showing career progress across several roles.',
    layout: 'side-left', header: 'left', photo: 'none', heading: 'caps-rule', contact: 'icons', skills: 'bullets',
    dates: 'right', fonts: { head: 'montserrat', body: 'arial' }, size: 10,
    side: ['contact', 'skills', 'languages', 'certifications', 'interests', 'references'],
    vars: { accent: '#263544', ink: '#263544', muted: '#4b5866', line: '#263544', 'side-w': '33%' },
    timeline: true
  },
  {
    id: 'sidebar', name: 'Dark sidebar', docTypes: RESUME,
    best: 'Creative and design roles that welcome a photo.',
    layout: 'side-left', header: 'side', photo: 'cover', heading: 'short', contact: 'labels', skills: 'bullets',
    dates: 'below', fonts: { head: 'jakarta', body: 'jakarta' }, size: 10,
    side: ['contact', 'skills', 'languages', 'interests'],
    vars: { accent: '#182a42', ink: '#2a3443', muted: '#4a5566', 'side-bg': '#182a42', 'side-ink': '#ffffff', 'side-muted': '#c3cfdf', 'side-head': '#ffffff', 'side-w': '34%' }
  },
  {
    id: 'minimal', name: 'Minimal two-column', docTypes: RESUME,
    best: 'A clean, modern look without a photo.',
    layout: 'side-left', header: 'center', photo: 'none', heading: 'short', contact: 'labels', skills: 'bullets',
    dates: 'below', fonts: { head: 'jakarta', body: 'jakarta' }, size: 10,
    side: ['contact', 'skills', 'education', 'languages', 'certifications'],
    vars: { accent: '#1e40af', ink: '#1f2933', muted: '#4b5563', 'side-w': '32%', 'side-rule': '#1e40af' }
  },
  {
    id: 'panel', name: 'Grey panel', docTypes: RESUME,
    best: 'Highlighting key skills next to your career history.',
    layout: 'side-left', header: 'left', photo: 'none', heading: 'large', contact: 'inline', skills: 'bullets',
    dates: 'below', fonts: { head: 'arial', body: 'arial' }, size: 10.5,
    side: ['skills', 'education', 'certifications', 'languages'],
    vars: { accent: '#111111', ink: '#111111', muted: '#555555', 'side-bg': '#f4f5f7', 'side-ink': '#111111', 'side-muted': '#555555', 'side-w': '33%', line: '#cfd3d8' }
  },
  {
    id: 'mint', name: 'Mint banner', docTypes: RESUME,
    best: 'Entry-level applicants who want a friendly, easy-to-scan page.',
    layout: 'single', header: 'split', photo: 'none', heading: 'tint', contact: 'stack-right', skills: 'columns',
    dates: 'below', fonts: { head: 'jakarta', body: 'jakarta' }, size: 10, summaryInHeader: true,
    vars: { accent: '#17694a', ink: '#1f2a24', muted: '#4a5a52', tint: '#dcf2e7' }
  },
  {
    id: 'accent', name: 'Orange accent', docTypes: RESUME,
    best: 'Graphic, marketing, and web roles with a photo.',
    layout: 'side-right', header: 'boxed', photo: 'square', heading: 'square', contact: 'icons', skills: 'bullets',
    dates: 'below', fonts: { head: 'arial', body: 'arial' }, size: 9.5,
    side: ['summary', 'skills', 'languages', 'certifications', 'awards', 'interests'],
    vars: { accent: '#e8900c', ink: '#1f2328', muted: '#4b5058', 'head-bg': '#eef0f2', 'side-w': '35%', 'side-rule': '#e8900c' }
  },
  {
    id: 'navy', name: 'Navy labels', docTypes: RESUME,
    best: 'Students and fresh graduates with education first.',
    layout: 'label', header: 'center', photo: 'none', heading: 'label', contact: 'grid', skills: 'columns',
    dates: 'below', fonts: { head: 'playfair', body: 'montserrat' }, size: 9.5, topbar: true, summaryInHeader: true,
    vars: { accent: '#26385e', ink: '#1d2433', muted: '#525a69', line: '#d5d9e0' }
  },
  {
    id: 'tech', name: 'Tech', docTypes: RESUME,
    best: 'Technical and IT roles with many tools and projects.',
    layout: 'single', header: 'left', photo: 'none', heading: 'bar', contact: 'inline', skills: 'tags',
    dates: 'right', fonts: { head: 'jakarta', body: 'jakarta' }, size: 10,
    vars: { accent: '#0f6e66', ink: '#17212b', muted: '#4a5561', line: '#cfe5e2' }
  },

  /* ========================= CVs ========================= */
  {
    id: 'cv-classic', name: 'Classic academic', docTypes: CV, recommended: ['cv-academic'],
    best: 'Graduate school, scholarships, research, and teaching applications.',
    layout: 'single', header: 'center', photo: 'none', heading: 'rule', contact: 'inline', skills: 'inline',
    dates: 'right', fonts: { head: 'times', body: 'times' }, size: 11, docLabel: true,
    vars: { accent: '#111111', ink: '#111111', muted: '#333333' }
  },
  {
    id: 'cv-ph', name: 'Philippine photo header', docTypes: CV, recommended: ['cv-ph'],
    best: 'Local employers and government offices that expect a photo and personal details.',
    layout: 'side-left', header: 'photo-left', photo: 'id', heading: 'pill', contact: 'labels', skills: 'bullets',
    dates: 'below', fonts: { head: 'jakarta', body: 'jakarta' }, size: 9.5,
    side: ['contact', 'info', 'skills', 'languages'],
    vars: { accent: '#13294b', ink: '#1b2a3a', muted: '#4a5868', line: '#c9d3e0', 'side-w': '36%' }
  },
  {
    id: 'cv-modern', name: 'Modern CV', docTypes: CV, recommended: ['cv-ph'],
    best: 'A contemporary CV with a photo for companies and agencies.',
    layout: 'side-left', header: 'band-main', photo: 'round', heading: 'dot', contact: 'labels', skills: 'bullets',
    dates: 'below', fonts: { head: 'jakarta', body: 'jakarta' }, size: 9.5, docLabel: false,
    side: ['contact', 'info', 'skills', 'languages'],
    vars: { accent: '#3a3a48', ink: '#24242c', muted: '#4d4d58', 'side-bg': '#e4e2e7', 'side-ink': '#24242c', 'side-muted': '#4d4d58', 'band-bg': '#3a3a48', 'side-w': '35%' }
  },
  {
    id: 'cv-soft', name: 'Soft sidebar', docTypes: CV, recommended: ['cv-ph'],
    best: 'Fresh graduates listing education by level and seminars attended.',
    layout: 'side-left', header: 'side', photo: 'round', heading: 'double', contact: 'icons', skills: 'bullets',
    dates: 'below', fonts: { head: 'montserrat', body: 'jakarta' }, size: 9.5,
    side: ['contact', 'summary', 'info', 'skills', 'languages'],
    vars: { accent: '#3d3d3d', ink: '#262626', muted: '#555555', 'side-bg': '#f2f2f2', 'side-ink': '#262626', 'side-muted': '#555555', 'side-w': '37%' }
  },
  {
    id: 'cv-simple', name: 'Simple CV', docTypes: CV, recommended: ['cv-ph'],
    best: 'Quick, plain applications that ask for a CV with personal details.',
    layout: 'single', header: 'title', photo: 'none', heading: 'plain', contact: 'stack', skills: 'bullets',
    dates: 'right', fonts: { head: 'jakarta', body: 'jakarta' }, size: 10.5,
    vars: { accent: '#4c1d95', ink: '#1c1c22', muted: '#4a4a55' }
  },
  {
    id: 'cv-portrait', name: 'Portrait header', docTypes: CV, recommended: ['cv-ph'],
    best: 'Service, healthcare, and caregiving roles that expect a photo.',
    layout: 'side-left', header: 'photo-left', photo: 'round', heading: 'caps', contact: 'icons', skills: 'bullets',
    dates: 'right', fonts: { head: 'montserrat', body: 'jakarta' }, size: 9.5,
    side: ['summary', 'info', 'trainings', 'languages'],
    vars: { accent: '#2b2b2b', ink: '#222222', muted: '#555555', 'side-w': '36%', 'side-rule': '#444444' }
  },
  {
    id: 'cv-scholar', name: 'Scholar', docTypes: CV, recommended: ['cv-academic'],
    best: 'Faculty and research positions with long publication lists.',
    layout: 'single', header: 'left', photo: 'none', heading: 'smallcaps', contact: 'inline', skills: 'inline',
    dates: 'left', fonts: { head: 'lora', body: 'lora' }, size: 10.5, docLabel: true,
    vars: { accent: '#7a2e2e', ink: '#1d1d1d', muted: '#4a4a4a', line: '#7a2e2e' }
  },
  {
    id: 'cv-research', name: 'Research sidebar', docTypes: CV, recommended: ['cv-academic'],
    best: 'Graduate applications with research, grants, and memberships.',
    layout: 'side-right', header: 'band', photo: 'none', heading: 'short', contact: 'labels', skills: 'bullets',
    dates: 'right', fonts: { head: 'playfair', body: 'jakarta' }, size: 9.5, docLabel: true,
    side: ['contact', 'skills', 'languages', 'grants', 'awards', 'memberships', 'references'],
    vars: { accent: '#7f1d1d', ink: '#1f1a1a', muted: '#55494a', 'side-bg': '#f7f1ef', 'side-ink': '#1f1a1a', 'side-muted': '#55494a', 'head-bg': '#7f1d1d', 'head-ink': '#ffffff', 'side-w': '34%' }
  },
  {
    id: 'cv-formal', name: 'Government formal', docTypes: CV, recommended: ['cv-ph'],
    best: 'Government offices and agencies that expect a formal, boxed layout.',
    layout: 'single', header: 'photo-right', photo: 'id', heading: 'box', contact: 'stack', skills: 'columns',
    dates: 'right', fonts: { head: 'arial', body: 'arial' }, size: 10, docLabel: true,
    vars: { accent: '#111111', ink: '#111111', muted: '#333333', box: '#e3e6ea', line: '#9aa1a9' }
  },
  {
    id: 'cv-elegant', name: 'Elegant', docTypes: CV, recommended: ['cv-academic'],
    best: 'Any CV that should look refined and formal.',
    layout: 'single', header: 'center', photo: 'round', heading: 'centered', contact: 'inline', skills: 'inline',
    dates: 'right', fonts: { head: 'playfair', body: 'lora' }, size: 10.5, docLabel: true, photoOptional: true,
    vars: { accent: '#115e59', ink: '#1b1f1f', muted: '#465050', line: '#115e59' }
  }
];
