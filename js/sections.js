// Section catalog: which sections each document type has, in what order,
// what they are called, and how they are drawn.
//
// Section kinds:
//   text        one paragraph (summary)
//   info        label/value pairs (personal information)
//   entries     title, organization, place, dates, bullet points (experience, education, research...)
//   list        simple items with optional detail and date (certifications, awards, trainings...)
//   skills      short items (skills, interests)
//   languages   name + proficiency
//   citations   numbered references in one citation style (publications, presentations)
//   references  people with position, organization, phone and email
//   statement   certification statement with signature, date and place
//
// Entries for the sections below the summary are entered in the next build step;
// templates already know how to draw every kind.

export const SECTIONS = {
  summary:        { kind: 'text' },
  info:           { kind: 'info',       label: 'Personal Information' },
  experience:     { kind: 'entries',    label: 'Work Experience',
                    byType: { 'cv-academic': 'Professional Experience' } },
  education:      { kind: 'entries',    label: 'Education',
                    byType: { 'cv-ph': 'Educational Background' } },
  research:       { kind: 'entries',    label: 'Research Experience' },
  teaching:       { kind: 'entries',    label: 'Teaching Experience' },
  projects:       { kind: 'entries',    label: 'Projects' },
  publications:   { kind: 'citations',  label: 'Publications' },
  presentations:  { kind: 'citations',  label: 'Conference Presentations' },
  grants:         { kind: 'list',       label: 'Grants and Fellowships' },
  awards:         { kind: 'list',       label: 'Awards and Honors',
                    byType: { 'cv-ph': 'Awards and Recognition' } },
  certifications: { kind: 'list',       label: 'Certifications' },
  trainings:      { kind: 'list',       label: 'Trainings and Seminars' },
  eligibility:    { kind: 'list',       label: 'Eligibility and Licenses' },
  memberships:    { kind: 'list',       label: 'Professional Memberships' },
  leadership:     { kind: 'entries',    label: 'Leadership and Activities' },
  skills:         { kind: 'skills',     label: 'Skills',
                    byType: { 'cv-academic': 'Technical Skills' } },
  languages:      { kind: 'languages',  label: 'Languages' },
  interests:      { kind: 'skills',     label: 'Interests' },
  references:     { kind: 'references', label: 'References',
                    byType: { 'cv-ph': 'Character References' } },
  certification:  { kind: 'statement',  label: 'Certification' }
};

// Section order per document type, following common practice:
// resumes lead with experience; academic CVs lead with education and research;
// Philippine-style CVs lead with personal information and education.
export const ORDER = {
  resume: ['summary', 'experience', 'education', 'projects', 'skills', 'certifications',
           'leadership', 'awards', 'languages', 'interests', 'references'],
  'cv-academic': ['summary', 'education', 'research', 'publications', 'presentations', 'teaching',
                  'experience', 'grants', 'awards', 'memberships', 'skills', 'languages', 'references'],
  'cv-ph': ['summary', 'info', 'education', 'experience', 'trainings', 'eligibility', 'skills',
            'languages', 'awards', 'references', 'certification']
};

export function sectionLabel(id, type, state) {
  if (id === 'summary') return state.summary.heading;
  const s = SECTIONS[id];
  return s.byType?.[type] || s.label;
}

// Empty containers for every repeatable section (merged into the state).
export const DEFAULT_STATEMENT = 'I hereby certify that the above information is true and correct to the best of my knowledge and belief.';

export function emptySections() {
  return {
    experience: [], education: [], research: [], teaching: [], projects: [], leadership: [],
    publications: [], presentations: [],
    grants: [], awards: [], certifications: [], trainings: [], eligibility: [], memberships: [],
    skills: [], languages: [], interests: [],
    references: [], referencesOnRequest: false,
    certification: { statement: DEFAULT_STATEMENT, date: '', place: '', signature: '' },
    // User-made sections such as About Me, Profile, Volunteer Work: { title, style: 'paragraph' | 'bullets', content }
    custom: []
  };
}
