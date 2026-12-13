// Document types, wizard steps and fields.
// Steps and fields can be limited to some document types (`types`) and can
// change their wording per type (`byType`). getSteps(type) resolves both.

export const DOC_TYPES = {
  resume: {
    name: 'Resume',
    short: 'A short, targeted summary of your skills and experience for one kind of job.',
    best: 'Most private-company and online job applications.',
    defaultTemplate: 'ats'
  },
  'cv-academic': {
    name: 'Academic CV',
    short: 'A complete record of your education, research, publications, teaching, and awards.',
    best: 'Graduate school, scholarships, research, and teaching positions.',
    defaultTemplate: 'cv-classic'
  },
  'cv-ph': {
    name: 'Philippine-style CV',
    short: 'A CV with a formal photo, full personal information, trainings, and a signed certification.',
    best: 'Local employers, government offices, and agencies that ask for a CV or biodata.',
    defaultTemplate: 'cv-ph'
  }
};

export const DOC_TYPE_IDS = Object.keys(DOC_TYPES);

const ALL_STEPS = [
  {
    id: 'personal',
    title: 'Personal details',
    intro: 'Start with how employers can reach you. Fill in every field. If something does not apply to you, select "Not applicable" under it.',
    fields: [
      { path: 'personal.fullName', label: 'Full name', type: 'text', required: true,
        autocomplete: 'name', hint: 'As you want it printed, for example Juan A. Dela Cruz.',
        pattern: /^[\p{L}][\p{L}.'-]*(\s+[\p{L}.'-]+)+$/u,
        patternMessage: 'Enter your first and last name using letters, spaces, periods, apostrophes or hyphens only.' },
      { path: 'personal.jobTitle', label: 'Professional title', type: 'text', minLength: 2,
        autocomplete: 'organization-title', hint: 'The role you are applying for, for example Junior Web Developer.',
        byType: {
          'cv-academic': { label: 'Academic title or position', hint: 'For example PhD Candidate in Computer Science, or Instructor I.' },
          'cv-ph': { hint: 'The position you are applying for, for example Administrative Assistant.' }
        } },
      { path: 'personal.email', label: 'Email address', type: 'email', required: true,
        noun: 'email address', autocomplete: 'email', hint: 'Use a professional address you check often.' },
      { path: 'personal.phone', label: 'Phone number', type: 'tel',
        noun: 'phone number', autocomplete: 'tel', inputmode: 'tel', hint: 'For example 0917 123 4567 or +63 917 123 4567.' },
      { path: 'personal.address', label: 'Address', type: 'text', minLength: 3,
        autocomplete: 'address-level2', hint: 'City and province is usually enough, for example Quezon City, Metro Manila.',
        byType: {
          'cv-ph': { hint: 'Philippine CVs often include the full address, for example 32 Zone 4, Anonas East, Urdaneta City, Pangasinan.', autocomplete: 'street-address' }
        } },
      { path: 'personal.linkedin', label: 'LinkedIn profile', type: 'url',
        noun: 'LinkedIn profile', urlExample: 'linkedin.com/in/yourname',
        autocomplete: 'url', hint: 'For example linkedin.com/in/yourname.' },
      { path: 'personal.website', label: 'Portfolio or website', type: 'url',
        noun: 'portfolio or website', urlExample: 'github.com/yourname',
        autocomplete: 'url', hint: 'GitHub, Behance, or a personal site.',
        byType: {
          'cv-academic': { label: 'Academic profile or website', noun: 'academic profile or website', urlExample: 'scholar.google.com/citations?user=...',
            hint: 'Google Scholar, ORCID, ResearchGate, or a personal academic site.' }
        } },
      { path: 'personal.photo', label: 'Photo', type: 'photo',
        hint: 'JPG, PNG or WebP. A recent formal photo with a plain background. The photo is shown only in templates with a photo area.',
        byType: {
          'cv-ph': { hint: 'JPG, PNG or WebP. A recent 2 × 2 formal photo with a plain white background is expected for most Philippine CVs.' },
          'cv-academic': { hint: 'Academic CVs usually do not include a photo. Select "Not applicable" unless the institution asks for one.' }
        } }
    ]
  },
  {
    id: 'info',
    types: ['cv-ph'],
    title: 'Personal information',
    intro: 'Philippine-style CVs usually list these details. Include only what the employer asks for. Select "Not applicable" for anything you prefer to leave out.',
    fields: [
      { path: 'info.birthDate', label: 'Date of birth', type: 'date', noun: 'date of birth',
        autocomplete: 'bday', hint: 'Your age is calculated from this automatically.' },
      { path: 'info.birthPlace', label: 'Place of birth', type: 'text', minLength: 3, noun: 'place of birth',
        hint: 'City or municipality and province, for example Urdaneta City, Pangasinan.' },
      { path: 'info.sex', label: 'Sex', type: 'select', noun: 'sex',
        options: ['', 'Female', 'Male'], hint: 'As it appears on your government ID.' },
      { path: 'info.civilStatus', label: 'Civil status', type: 'select', noun: 'civil status',
        options: ['', 'Single', 'Married', 'Widowed', 'Separated', 'Annulled'] },
      { path: 'info.citizenship', label: 'Citizenship', type: 'text', minLength: 3,
        hint: 'For example Filipino.' },
      { path: 'info.religion', label: 'Religion', type: 'text', minLength: 3,
        hint: 'Optional on most applications. Select "Not applicable" if you prefer not to include it.' },
      { path: 'info.height', label: 'Height', type: 'text', noun: 'height',
        pattern: /^\d{1,3}(\.\d+)?\s?(cm|m)$|^\d['’]\s?\d{1,2}(["”]|\s?in)?$/i,
        patternMessage: 'Enter your height in centimeters or feet and inches, for example 160 cm or 5\'3".',
        hint: 'For example 160 cm or 5\'3". Usually asked only for some jobs, such as uniformed or service roles.' },
      { path: 'info.weight', label: 'Weight', type: 'text', noun: 'weight',
        pattern: /^\d{2,3}(\.\d+)?\s?(kg|kgs|lbs?)$/i,
        patternMessage: 'Enter your weight with a unit, for example 57 kg or 125 lbs.',
        hint: 'For example 57 kg. Usually asked only for some jobs.' }
    ]
  },
  {
    id: 'summary',
    title: 'Summary',
    intro: 'Write 2 to 4 sentences about who you are, what you are good at, and the role you want.',
    byType: {
      'cv-academic': { title: 'Research profile', intro: 'Describe your research interests and academic focus in 2 to 5 sentences.' },
      'cv-ph': { title: 'Career objective', intro: 'Write 1 to 3 sentences about the position you want and what you can contribute.' }
    },
    fields: [
      { path: 'summary.heading', label: 'Section title', type: 'select',
        options: ['Professional Summary', 'Profile', 'About Me', 'Career Objective'],
        hint: 'Experienced applicants often use "Professional Summary". Fresh graduates often use "Career Objective".',
        byType: {
          'cv-academic': { options: ['Research Interests', 'Research Profile', 'Personal Statement', 'Profile'],
            hint: 'Most academic CVs use "Research Interests".' },
          'cv-ph': { options: ['Career Objective', 'Objective', 'Professional Summary', 'About Me'],
            hint: 'Most Philippine CVs use "Career Objective" or "Objective".' }
        } },
      { path: 'summary.text', label: 'Summary text', noun: 'summary', type: 'textarea', rows: 7, recommendedMax: 600, minLength: 40,
        hint: 'Mention your field, strongest skills, and the value you bring to the employer.',
        example: 'Fourth-year Computer Science student with hands-on experience building Android apps in Flutter and training image classification models. Seeking an entry-level developer role where I can contribute to user-focused products and continue growing as a software engineer.',
        byType: {
          'cv-academic': { label: 'Research profile text', noun: 'research profile', recommendedMax: 900,
            hint: 'Name your field, research questions, methods, and the problems you want to work on.',
            example: 'My research focuses on lightweight computer vision models for on-device inspection tasks, with an emphasis on deployment under limited computing resources. I am interested in dataset design, model compression, and the evaluation of vision systems in real retail settings.' },
          'cv-ph': { label: 'Objective text', noun: 'career objective', recommendedMax: 400,
            hint: 'Name the position and how your skills will help the employer.',
            example: 'To obtain a position as an Administrative Assistant where I can apply my organizational and computer skills, contribute to efficient office operations, and continue to grow professionally.' }
        } }
    ]
  }
];

// Steps that hold repeatable sections. `sections` lists the section editors
// shown on the step (see sectiondefs.js); it can change per document type.
const SECTION_STEPS = [
  { id: 'experience', title: 'Work experience', sections: ['experience'],
    intro: 'Add each job, internship, or on-the-job training, starting with the most recent. Select "Add work experience" as many times as you need.',
    byType: { 'cv-academic': { title: 'Professional experience', intro: 'Add jobs outside research and teaching, starting with the most recent.' } } },
  { id: 'education', title: 'Education', sections: ['education'],
    intro: 'Add your schools, starting with the most recent.',
    byType: { 'cv-ph': { title: 'Educational background', intro: 'Add each level you finished or are taking, starting with the highest: tertiary, then secondary, then primary.' } } },
  { id: 'projects', title: 'Projects and activities', sections: ['projects', 'leadership'],
    intro: 'Projects show what you can build. Activities show leadership and teamwork. Add as many as you like, or mark a part "Not applicable".' },
  { id: 'research', title: 'Research and teaching', sections: ['research', 'teaching'],
    intro: 'Add research roles and teaching experience, starting with the most recent.' },
  { id: 'publications', title: 'Publications and presentations', sections: ['publications', 'presentations'],
    intro: 'Add each publication and presentation as a full citation in one style.' },
  { id: 'trainings', title: 'Trainings and eligibility', sections: ['trainings', 'eligibility'],
    intro: 'Add seminars and trainings you attended, and any civil service eligibility or professional license.' },
  { id: 'skills', title: 'Skills and languages', sections: ['skills', 'languages'],
    byType: { resume: { sections: ['skills', 'languages', 'interests'] } },
    intro: 'Add the skills that match the job you want, and the languages you speak.' },
  { id: 'achievements', title: 'Certifications and awards', sections: ['certifications', 'awards'],
    intro: 'Add certifications, awards, and honors you received.',
    byType: {
      'cv-academic': { title: 'Grants, awards, and memberships', sections: ['grants', 'awards', 'memberships'], intro: 'Add funding, honors, and professional organizations.' },
      'cv-ph': { title: 'Awards and recognition', sections: ['awards'], intro: 'Add awards, recognition, and certificates of merit.' }
    } },
  { id: 'references', title: 'References', sections: ['references'],
    intro: 'Add people who can describe your work or character, or choose "Available upon request".',
    byType: { 'cv-ph': { title: 'Character references', intro: 'Add 2 or 3 people who are not your relatives, such as a former supervisor or teacher.' } } },
  { id: 'certification', title: 'Certification and signature', sections: ['certification'],
    intro: 'Philippine CVs end with a signed statement that the information is true.' },
  { id: 'extra', title: 'More sections', sections: ['custom'], optional: true,
    intro: 'Add any other section you need, for example About Me, Profile, Volunteer Work, or Hobbies. Each one appears at the end of your document. This step is optional.' },
  { id: 'finish', title: 'Finish and download', kind: 'finish',
    intro: 'Check your document, then print it or download it. You can still go back to any step.' }
];

// Step order per document type, following the order of the printed document.
const STEP_ORDER = {
  resume: ['personal', 'summary', 'experience', 'education', 'projects', 'skills', 'achievements', 'references', 'extra', 'finish'],
  'cv-academic': ['personal', 'summary', 'education', 'research', 'publications', 'experience', 'achievements', 'skills', 'references', 'extra', 'finish'],
  'cv-ph': ['personal', 'info', 'summary', 'education', 'experience', 'trainings', 'skills', 'achievements', 'references', 'certification', 'extra', 'finish']
};

// Resolve steps and fields for one document type.
export function getSteps(type = 'resume') {
  const byId = Object.fromEntries([...ALL_STEPS, ...SECTION_STEPS].map((st) => [st.id, st]));
  return STEP_ORDER[type].map((id) => {
    const step = byId[id];
    return {
      ...step,
      ...(step.byType?.[type] || {}),
      fields: (step.fields || [])
        .filter((f) => !f.types || f.types.includes(type))
        .map((f) => ({ ...f, ...(f.byType?.[type] || {}) })),
      sections: (step.byType?.[type]?.sections || step.sections || [])
    };
  });
}

// Every field path that belongs to a type (used to hide data from other types).
export function fieldPaths(type) {
  return new Set(getSteps(type).flatMap((s) => s.fields.map((f) => f.path)));
}

export const PAPERS = {
  a4:     { label: 'A4 (210 × 297 mm)',               w: '210mm', h: '297mm' },
  letter: { label: 'Letter / short bond (8.5 × 11 in)', w: '8.5in', h: '11in' },
  folio:  { label: 'Long bond / folio (8.5 × 13 in)',   w: '8.5in', h: '13in' },
  legal:  { label: 'US Legal (8.5 × 14 in)',            w: '8.5in', h: '14in' }
};

// Age in whole years from an ISO date (yyyy-mm-dd).
export function ageFrom(iso) {
  const d = new Date(iso + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
  return age;
}
