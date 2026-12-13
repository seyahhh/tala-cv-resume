// Fictional sample content used only for template previews and thumbnails.
// Names, schools, and companies are invented.
import { defaultState } from './state.js';

const common = {
  personal: {
    fullName: 'Juan A. Dela Cruz',
    email: 'juan.delacruz@example.com',
    phone: '0917 123 4567',
    address: 'Quezon City, Metro Manila',
    linkedin: 'linkedin.com/in/juandc',
    website: 'github.com/juandc',
    photo: ''
  }
};

const resume = {
  personal: { ...common.personal, jobTitle: 'Junior Web Developer' },
  summary: {
    heading: 'Professional Summary',
    text: 'Computer Science graduate with hands-on experience building responsive web and mobile applications. Comfortable across the stack, from accessible interfaces to REST APIs, and focused on clean, tested code.'
  },
  sections: {
    experience: [
      { title: 'Web Developer Intern', org: 'Lumen Digital Solutions', location: 'Makati City', start: 'Jan 2026', end: 'May 2026',
        bullets: ['Built 12 reusable interface components used across 3 client websites.', 'Cut page load time by 35% by compressing images and deferring scripts.', 'Fixed 40+ accessibility issues found in WCAG audits.'] },
      { title: 'Freelance Virtual Assistant', org: 'Self-employed', location: 'Remote', start: 'Jun 2024', end: 'Dec 2025',
        bullets: ['Coordinated schedules and listings for 4 real estate clients.', 'Managed photo production timelines for 30+ property shoots.'] }
    ],
    education: [
      { title: 'BS Computer Science', org: 'Laguna Polytechnic College', location: 'Laguna', start: '2022', end: '2026',
        bullets: ['Dean\'s Lister, 6 semesters', 'Thesis: Lightweight image classification for product labels'] }
    ],
    projects: [
      { title: 'Label Scanner App', org: 'Flutter, ML Kit', start: '2025', end: '2026', bullets: ['Android app that reads product labels offline in under 2 seconds.'] }
    ],
    skills: ['JavaScript', 'HTML and CSS', 'React', 'Flutter', 'Python', 'SQL', 'Git', 'Figma', 'Accessibility testing'],
    certifications: [{ name: 'Google UX Design Certificate', detail: 'Coursera', date: '2025' }],
    leadership: [{ title: 'President', org: 'Computer Science Society', start: '2025', end: '2026', bullets: ['Led a 15-member team that organized 6 workshops.'] }],
    awards: [{ name: 'Best Capstone Project', detail: 'College of Computing', date: '2026' }],
    languages: [{ name: 'English', level: 'Fluent' }, { name: 'Filipino', level: 'Native' }],
    interests: ['Badminton', 'Photography', 'Open-source'],
    references: [], referencesOnRequest: true
  }
};

const academic = {
  personal: { ...common.personal, jobTitle: 'MS Computer Science Candidate', website: 'orcid.org/0000-0002-1825-0097' },
  summary: {
    heading: 'Research Interests',
    text: 'Lightweight computer vision for on-device inspection, dataset design for low-resource settings, and human-centered evaluation of machine learning systems.'
  },
  sections: {
    education: [
      { title: 'MS Computer Science (in progress)', org: 'National University of Luzon', location: 'Quezon City', start: '2026', end: 'Present',
        bullets: ['Adviser: Dr. Maria L. Santos'] },
      { title: 'BS Computer Science, cum laude', org: 'Laguna Polytechnic College', location: 'Laguna', start: '2022', end: '2026',
        bullets: ['Thesis: Lightweight vision-based compliance classification for retail products'] }
    ],
    research: [
      { title: 'Research Assistant, Vision Systems Lab', org: 'National University of Luzon', start: 'Jun 2026', end: 'Present',
        bullets: ['Curated a 4,000-image dataset of damaged packaging with polygon annotations.', 'Benchmarked four lightweight YOLO variants on mobile hardware.'] }
    ],
    publications: [
      'Dela Cruz, J. A., & Santos, M. L. (2026). Lightweight detection of packaging damage on mobile devices. Philippine Journal of Computing, 18(2), 45–60.',
      'Dela Cruz, J. A. (2025). Evaluating optical character recognition for expiry dates on dot-matrix labels. In Proceedings of the National Conference on Computing (pp. 112–119).'
    ],
    presentations: ['Dela Cruz, J. A. (2026, March). On-device inspection of retail packaging. Paper presented at the National Conference on Computing, Cebu City.'],
    teaching: [{ title: 'Teaching Assistant, Data Structures', org: 'National University of Luzon', start: 'Aug 2026', end: 'Present', bullets: ['Led weekly laboratory sessions for 40 students.'] }],
    grants: [{ name: 'Graduate Research Scholarship', detail: 'Department of Science and Technology', date: '2026–2028' }],
    awards: [{ name: 'Best Paper Award', detail: 'National Conference on Computing', date: '2026' }],
    memberships: [{ name: 'Member, Computing Society of the Philippines', date: '2025–present' }],
    skills: ['Python', 'PyTorch', 'OpenCV', 'ONNX Runtime', 'R', 'LaTeX'],
    languages: [{ name: 'English', level: 'Fluent' }, { name: 'Filipino', level: 'Native' }],
    references: [
      { name: 'Dr. Maria L. Santos', position: 'Associate Professor', org: 'National University of Luzon', phone: '(02) 8123 4567', email: 'mlsantos@example.edu' },
      { name: 'Prof. Ramon B. Reyes', position: 'Department Chair', org: 'Laguna Polytechnic College', phone: '(049) 555 0101', email: 'rbreyes@example.edu' }
    ]
  }
};

const ph = {
  personal: { ...common.personal, jobTitle: 'Administrative Assistant', linkedin: '', website: '', address: '32 Zone 4, Anonas East, Urdaneta City, Pangasinan' },
  info: { birthDate: '2001-06-13', birthPlace: 'Urdaneta City, Pangasinan', sex: 'Male', civilStatus: 'Single', citizenship: 'Filipino', religion: '', height: '170 cm', weight: '65 kg' },
  summary: {
    heading: 'Career Objective',
    text: 'To obtain a position as an Administrative Assistant where I can apply my organizational and computer skills, support efficient office operations, and grow professionally.'
  },
  sections: {
    education: [
      { level: 'Tertiary', title: 'Bachelor of Science in Office Administration', org: 'Pangasinan Polytechnic College', location: 'Urdaneta City', start: '2019', end: '2023' },
      { level: 'Secondary', title: 'Senior High School, ABM Strand', org: 'Anonas National High School', location: 'Urdaneta City', start: '2017', end: '2019' },
      { level: 'Primary', title: 'Elementary', org: 'Anonas Elementary School', location: 'Urdaneta City', start: '2007', end: '2013' }
    ],
    experience: [
      { title: 'Office Clerk', org: 'Municipal Treasurer\'s Office', location: 'Urdaneta City', start: 'Aug 2023', end: 'Present',
        bullets: ['Encode and file 200+ tax documents each week.', 'Assist walk-in clients with forms and payments.'] },
      { title: 'On-the-Job Trainee (300 hours)', org: 'City Human Resource Office', location: 'Urdaneta City', start: 'Feb 2023', end: 'May 2023',
        bullets: ['Prepared personnel records and attendance reports.'] }
    ],
    trainings: [
      { name: 'Records Management Seminar', detail: 'Civil Service Commission Regional Office', date: 'March 2024' },
      { name: 'Basic Computer Literacy Training', detail: 'TESDA', date: 'August 2022' }
    ],
    eligibility: [{ name: 'Career Service Professional', detail: 'Civil Service Commission', date: '2024' }],
    skills: ['Microsoft Word, Excel and PowerPoint', 'Records management', 'Customer service', 'Typing (60 wpm)', 'Time management'],
    languages: [{ name: 'English', level: 'Fluent' }, { name: 'Filipino', level: 'Native' }, { name: 'Ilocano', level: 'Conversational' }],
    awards: [{ name: 'Best On-the-Job Trainee', detail: 'City Human Resource Office', date: '2023' }],
    references: [
      { name: 'Ms. Rowena P. Santos', position: 'Administrative Officer IV', org: 'City Human Resource Office', phone: '0966 716 0901', email: '' },
      { name: 'Mr. Carlo D. Ramos', position: 'Municipal Treasurer', org: 'Municipal Treasurer\'s Office', phone: '0917 555 0202', email: '' }
    ],
    certification: { statement: 'I hereby certify that the above information is true and correct to the best of my knowledge and belief.', date: '', place: 'Urdaneta City', signature: '' }
  }
};

const SAMPLES = { resume, 'cv-academic': academic, 'cv-ph': ph };

export function sampleState(type, templateId, photo = '') {
  const base = defaultState();
  const src = SAMPLES[type];
  return {
    ...base,
    personal: { ...base.personal, ...src.personal, photo },
    info: { ...base.info, ...(src.info || {}) },
    summary: { ...src.summary },
    sections: { ...base.sections, ...src.sections },
    settings: { ...base.settings, docType: type, template: templateId },
    na: { 'info.religion': true }
  };
}
