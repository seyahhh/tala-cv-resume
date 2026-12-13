// Form definitions for every repeatable section: what an entry contains,
// what the buttons say, and the hints shown to the user.
//
// Entry field types used by editors.js:
//   text, textarea, select, dates (start month/year, end month/year, "Present"), monthyear

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export { MONTHS };

const describe = (hint, example) => ({ key: 'description', label: 'Description', type: 'textarea', rows: 4, hint, example });

export const SECTION_DEFS = {
  experience: {
    kind: 'entries', noun: 'work experience', title: 'Work experience', add: 'Add work experience',
    byType: { 'cv-academic': { title: 'Professional experience', noun: 'professional experience', add: 'Add professional experience' } },
    fields: [
      { key: 'title', label: 'Job title', type: 'text', required: true, hint: 'For example Office Clerk or Web Developer Intern.' },
      { key: 'org', label: 'Company or organization', type: 'text', required: true },
      { key: 'location', label: 'Location', type: 'text', hint: 'City or "Remote". Leave blank if not needed.' },
      { key: 'dates', type: 'dates', presentLabel: 'I currently work here' },
      describe('One point per line. Start with an action word and add numbers where you can.',
        'Encoded and filed 200+ documents each week\nReduced filing time by 30% by organizing a new folder system')
    ]
  },
  education: {
    kind: 'entries', noun: 'education entry', title: 'Education', add: 'Add education',
    byType: { 'cv-ph': { title: 'Educational background' } },
    fields: [
      { key: 'level', label: 'Level', type: 'select', required: true, types: ['cv-ph'],
        options: ['', 'Tertiary', 'Graduate studies', 'Vocational', 'Secondary', 'Primary'],
        hint: 'Philippine CVs usually list Tertiary, Secondary, and Primary.' },
      { key: 'title', label: 'Degree, course, or program', type: 'text', required: true,
        hint: 'For example Bachelor of Science in Computer Science, or Senior High School, STEM Strand.' },
      { key: 'org', label: 'School', type: 'text', required: true },
      { key: 'location', label: 'Location', type: 'text' },
      { key: 'dates', type: 'dates', presentLabel: 'I am currently studying here' },
      describe('Optional. Honors, awards, GPA, thesis title, or relevant courses, one per line.',
        'Dean\'s Lister, 6 semesters\nThesis: Lightweight image classification for product labels')
    ]
  },
  research: {
    kind: 'entries', noun: 'research experience', title: 'Research experience', add: 'Add research experience',
    fields: [
      { key: 'title', label: 'Role or project title', type: 'text', required: true, hint: 'For example Research Assistant, Vision Systems Lab.' },
      { key: 'org', label: 'Institution or adviser', type: 'text', required: true },
      { key: 'location', label: 'Location', type: 'text' },
      { key: 'dates', type: 'dates', presentLabel: 'This is ongoing' },
      describe('Your role, methods, and results, one per line.')
    ]
  },
  teaching: {
    kind: 'entries', noun: 'teaching experience', title: 'Teaching experience', add: 'Add teaching experience',
    fields: [
      { key: 'title', label: 'Course or role', type: 'text', required: true, hint: 'For example Teaching Assistant, Data Structures.' },
      { key: 'org', label: 'Institution', type: 'text', required: true },
      { key: 'location', label: 'Location', type: 'text' },
      { key: 'dates', type: 'dates', presentLabel: 'I currently teach this' },
      describe('Class size, responsibilities, or results, one per line.')
    ]
  },
  projects: {
    kind: 'entries', noun: 'project', title: 'Projects', add: 'Add project',
    fields: [
      { key: 'title', label: 'Project name', type: 'text', required: true },
      { key: 'org', label: 'Tools, course, or organization', type: 'text', hint: 'For example Flutter, ML Kit, or Capstone Project.' },
      { key: 'location', label: 'Link', type: 'text', hint: 'Optional. A live link or repository, for example github.com/you/project.' },
      { key: 'dates', type: 'dates', presentLabel: 'This is ongoing', optionalStart: true },
      describe('What it does and your part in it, one per line.')
    ]
  },
  leadership: {
    kind: 'entries', noun: 'leadership role or activity', title: 'Leadership and activities', add: 'Add leadership or activity',
    fields: [
      { key: 'title', label: 'Role', type: 'text', required: true, hint: 'For example President, or Volunteer.' },
      { key: 'org', label: 'Organization', type: 'text', required: true },
      { key: 'location', label: 'Location', type: 'text' },
      { key: 'dates', type: 'dates', presentLabel: 'I am still in this role' },
      describe('What you led or achieved, one per line.')
    ]
  },

  certifications: {
    kind: 'list', noun: 'certification', title: 'Certifications', add: 'Add certification',
    fields: [
      { key: 'name', label: 'Certification name', type: 'text', required: true, hint: 'For example Google UX Design Certificate or NC II in Computer Systems Servicing.' },
      { key: 'detail', label: 'Issued by', type: 'text' },
      { key: 'when', label: 'Date issued', type: 'monthyear' }
    ]
  },
  trainings: {
    kind: 'list', noun: 'training or seminar', title: 'Trainings and seminars', add: 'Add training or seminar',
    fields: [
      { key: 'name', label: 'Title of training or seminar', type: 'text', required: true },
      { key: 'detail', label: 'Organizer, venue, or speaker', type: 'text' },
      { key: 'when', label: 'Date attended', type: 'monthyear' }
    ]
  },
  eligibility: {
    kind: 'list', noun: 'eligibility or license', title: 'Eligibility and licenses', add: 'Add eligibility or license',
    fields: [
      { key: 'name', label: 'Eligibility or license', type: 'text', required: true, hint: 'For example Career Service Professional, or Licensed Professional Teacher.' },
      { key: 'detail', label: 'Issuing agency', type: 'text', hint: 'For example Civil Service Commission or PRC.' },
      { key: 'when', label: 'Date passed or issued', type: 'monthyear' }
    ]
  },
  awards: {
    kind: 'list', noun: 'award', title: 'Awards and honors', add: 'Add award',
    byType: { 'cv-ph': { title: 'Awards and recognition' } },
    fields: [
      { key: 'name', label: 'Award or honor', type: 'text', required: true },
      { key: 'detail', label: 'Given by', type: 'text' },
      { key: 'when', label: 'Date received', type: 'monthyear' }
    ]
  },
  grants: {
    kind: 'list', noun: 'grant or fellowship', title: 'Grants and fellowships', add: 'Add grant or fellowship',
    fields: [
      { key: 'name', label: 'Grant or fellowship', type: 'text', required: true },
      { key: 'detail', label: 'Funding organization', type: 'text' },
      { key: 'when', label: 'Date awarded', type: 'monthyear' }
    ]
  },
  memberships: {
    kind: 'list', noun: 'membership', title: 'Professional memberships', add: 'Add membership',
    fields: [
      { key: 'name', label: 'Organization and role', type: 'text', required: true, hint: 'For example Member, Computing Society of the Philippines.' },
      { key: 'detail', label: 'Notes', type: 'text' },
      { key: 'when', label: 'Member since', type: 'monthyear' }
    ]
  },

  skills: {
    kind: 'skills', noun: 'skill', title: 'Skills', add: 'Add skill',
    byType: { 'cv-academic': { title: 'Technical skills' } },
    hint: 'Type one skill and press Enter or select Add skill. For example Microsoft Excel, Customer service, Python.'
  },
  interests: {
    kind: 'skills', noun: 'interest', title: 'Interests', add: 'Add interest',
    hint: 'Optional on most resumes. For example Badminton, Photography, Volunteering.'
  },
  languages: {
    kind: 'languages', noun: 'language', title: 'Languages', add: 'Add language',
    levels: ['Native', 'Fluent', 'Advanced', 'Intermediate', 'Conversational', 'Basic']
  },
  publications: {
    kind: 'citations', noun: 'publication', title: 'Publications', add: 'Add publication',
    hint: 'Paste the full reference in one citation style, for example APA 7th edition.'
  },
  presentations: {
    kind: 'citations', noun: 'conference presentation', title: 'Conference presentations', add: 'Add presentation',
    hint: 'Paste the full reference, including the conference name, place, and date.'
  },
  references: {
    kind: 'references', noun: 'reference', title: 'References', add: 'Add reference',
    byType: { 'cv-ph': { title: 'Character references', noun: 'character reference', add: 'Add character reference' } },
    fields: [
      { key: 'name', label: 'Full name', type: 'text', required: true, hint: 'Include a title if used, for example Dr. or Engr.' },
      { key: 'position', label: 'Position', type: 'text', required: true },
      { key: 'org', label: 'Company or organization', type: 'text', required: true },
      { key: 'phone', label: 'Phone number', type: 'tel' },
      { key: 'email', label: 'Email address', type: 'email' }
    ]
  },
  certification: { kind: 'statement', noun: 'certification', title: 'Certification and signature' },
  custom: {
    kind: 'custom', noun: 'section', title: 'Your own sections', add: 'Add a section',
    fields: [
      { key: 'title', label: 'Section title', type: 'text', required: true, hint: 'For example About Me, Profile, Volunteer Work, Hobbies, or Seminars Attended.' },
      { key: 'style', label: 'Show the content as', type: 'select', required: true, options: ['Paragraph', 'Bullet points'] },
      { key: 'content', label: 'Content', type: 'textarea', rows: 5, required: true, hint: 'For bullet points, write one point per line.' }
    ]
  }
};

export function sectionDef(id, type) {
  const d = SECTION_DEFS[id];
  return { id, ...d, ...(d.byType?.[type] || {}),
    fields: d.fields?.filter((f) => !f.types || f.types.includes(type)) };
}

// "Jan 2026", "2026", or "" from month (1-12 as string) and year.
export function monthYear(month, year) {
  if (!year) return '';
  return month ? `${MONTH_SHORT[Number(month) - 1]} ${year}` : String(year);
}

export function entryDates(e) {
  if (e.start || e.end) return [e.start, e.end].filter(Boolean).join(' – '); // sample data
  const start = monthYear(e.startMonth, e.startYear);
  const end = e.present ? 'Present' : monthYear(e.endMonth, e.endYear);
  return [start, end].filter(Boolean).join(' – ');
}

export function entryBullets(e) {
  if (Array.isArray(e.bullets)) return e.bullets.filter(Boolean);
  return String(e.description || '').split('\n').map((l) => l.replace(/^\s*[-•*]\s*/, '').trim()).filter(Boolean);
}
