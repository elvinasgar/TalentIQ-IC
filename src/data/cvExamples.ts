// PROFESSIONAL CV EXAMPLES. All people and employers below are FICTIONAL, for
// layout and wording inspiration only. Users copy an example into their own CVs
// and replace every field with their real information.

import type { Resume, ResumeTemplate } from '../types/models';
import { newId, nowIso } from '../services/utils/ids';

export interface CvExample {
  key: string;
  label: string;
  level: string;
  template: ResumeTemplate;
  build: () => Resume;
}

const base = (template: ResumeTemplate, title: string): Resume => ({
  id: newId(),
  title,
  template,
  language: 'en',
  targetRole: '',
  personal: { fullName: '', headline: '', email: '', phone: '', location: '', linkedin: '' },
  summary: '',
  experience: [],
  education: [],
  skills: [],
  certifications: [],
  projects: [],
  photo: '',
  photoPosition: 'none',
  accent: '#1f5eff',
  extraSections: [],
  attachment: null,
  createdAt: nowIso(),
  updatedAt: nowIso(),
});

export const CV_EXAMPLES: CvExample[] = [
  {
    key: 'civil-engineer',
    label: 'Civil engineer (mid-level)',
    level: 'Mid-level · Construction',
    template: 'ats',
    build: () => ({
      ...base('ats', 'Example – Civil engineer'),
      targetRole: 'Project Engineer',
      personal: { fullName: 'Example Candidate (fictional)', headline: 'Civil Engineer | Structural design & site coordination', email: 'name@example.com', phone: '+00 00 000 00 00', location: 'City, Country', linkedin: 'linkedin.com/in/example' },
      summary: 'Civil engineer with five years of experience in reinforced concrete buildings. Experienced in design checks, quantity take-offs and coordinating RFIs between design teams and contractors. Works to Eurocode 2 and local standards, using AutoCAD, Revit and SAP2000.',
      experience: [
        { id: newId(), role: 'Civil Engineer', company: 'Example Construction Ltd. (fictional)', location: 'City', startDate: '2022-02', endDate: 'Present', bullets: [
          'Checked reinforcement and slab designs for a 14-storey residential block, reducing site rework by about 20% through earlier coordination with MEP drawings.',
          'Prepared quantity take-offs for three tender packages worth a combined value of about 6 million, finishing each one a week ahead of the deadline.',
          'Ran a weekly RFI log with 4 subcontractors and closed most items within five working days.',
        ] },
        { id: newId(), role: 'Junior Engineer', company: 'Sample Developments (fictional)', location: 'City', startDate: '2019-07', endDate: '2022-01', bullets: [
          'Supported site inspections for concrete pours and kept the inspection checklist up to date.',
          'Drafted method statements for formwork and scaffolding, reviewed by the site manager before issue.',
        ] },
      ],
      education: [{ id: newId(), institution: 'Example Technical University (fictional)', degree: 'BSc', field: 'Civil Engineering', startYear: '2015', endYear: '2019', details: '' }],
      skills: ['AutoCAD', 'Revit', 'SAP2000', 'Quantity take-off', 'Eurocode 2', 'Primavera P6', 'Method statements', 'RFI management'],
      certifications: ['Health and Safety on Construction Sites (example)'],
    }),
  },
  {
    key: 'project-manager',
    label: 'Project manager (senior)',
    level: 'Senior · Project management',
    template: 'executive',
    build: () => ({
      ...base('executive', 'Example – Project manager'),
      targetRole: 'Programme Manager',
      personal: { fullName: 'Example Candidate (fictional)', headline: 'Senior Project Manager | Delivery, budget & stakeholders', email: 'name@example.com', phone: '+00 00 000 00 00', location: 'City, Country', linkedin: 'linkedin.com/in/example' },
      summary: 'Senior project manager with ten years of experience delivering infrastructure and fit-out projects on time and within budget. Leads multi-disciplinary teams, manages client and contractor interfaces and reports monthly to executive sponsors.',
      experience: [
        { id: newId(), role: 'Senior Project Manager', company: 'Example Infrastructure Group (fictional)', location: 'City', startDate: '2020-03', endDate: 'Present', bullets: [
          'Led a programme of four concurrent projects with a combined budget of about 24 million, delivering two of them early.',
          'Set up change control and a monthly reporting pack that cut the number of late change requests by half.',
          'Managed a team of 12 across design, procurement and site delivery.',
        ] },
        { id: newId(), role: 'Project Manager', company: 'Sample Fit-Out Co. (fictional)', location: 'City', startDate: '2015-01', endDate: '2020-02', bullets: [
          'Delivered 30+ commercial fit-out projects, with an average client satisfaction score of 9/10 in post-handover reviews.',
          'Negotiated variations with subcontractors, recovering about 400,000 in costs that had been disputed.',
        ] },
      ],
      education: [{ id: newId(), institution: 'Example Business School (fictional)', degree: 'MBA', field: 'Project Management', startYear: '2013', endYear: '2015', details: '' }],
      skills: ['Stakeholder management', 'Budget control', 'Risk management', 'Primavera P6', 'Procurement', 'Team leadership'],
      certifications: ['PMP (example)', 'PRINCE2 Practitioner (example)'],
    }),
  },
  {
    key: 'graduate',
    label: 'Recent graduate (entry-level)',
    level: 'Graduate · Technology',
    template: 'student',
    build: () => ({
      ...base('student', 'Example – Graduate'),
      targetRole: 'Junior Software Developer',
      personal: { fullName: 'Example Candidate (fictional)', headline: 'Recent Computer Science graduate | Web development', email: 'name@example.com', phone: '+00 00 000 00 00', location: 'City, Country', linkedin: 'linkedin.com/in/example' },
      summary: 'Computer Science graduate with hands-on experience building web applications in React and Node.js. Completed a final-year project used by 200 students and two internships. Looking for a junior developer role where I can keep learning and contribute to a team.',
      experience: [
        { id: newId(), role: 'Software Development Intern', company: 'Example Tech Studio (fictional)', location: 'City', startDate: '2025-06', endDate: '2025-08', bullets: [
          'Built two internal dashboards in React and TypeScript, used by the support team daily.',
          'Wrote unit tests for a REST API, raising test coverage of the module from 40% to 75%.',
        ] },
      ],
      education: [{ id: newId(), institution: 'Example University (fictional)', degree: 'BSc', field: 'Computer Science', startYear: '2022', endYear: '2026', details: 'Final-year project: a timetable app for a student society (200 active users).' }],
      projects: [{ id: newId(), name: 'Campus Events App', role: 'Team lead', description: 'Led a team of four to build a web app for event listings with sign-up and reminders. Deployed on a free-tier host.', url: '', tags: ['React', 'Node.js'] }],
      skills: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'SQL', 'Git'],
      certifications: [],
    }),
  },
  {
    key: 'operations-manager',
    label: 'Operations manager (modern layout)',
    level: 'Mid-level · Operations',
    template: 'modern',
    build: () => ({
      ...base('modern', 'Example – Operations manager'),
      targetRole: 'Operations Manager',
      photoPosition: 'sidebar',
      personal: { fullName: 'Example Candidate (fictional)', headline: 'Operations Manager | Process improvement & logistics', email: 'name@example.com', phone: '+00 00 000 00 00', location: 'City, Country', linkedin: 'linkedin.com/in/example' },
      summary: 'Operations manager with seven years of experience running warehouse and logistics teams. Known for improving process flow, reducing costs and building teams that hit delivery targets.',
      experience: [
        { id: newId(), role: 'Operations Manager', company: 'Example Logistics (fictional)', location: 'City', startDate: '2021-01', endDate: 'Present', bullets: [
          'Redesigned picking routes in a 20,000 m² warehouse, cutting average picking time by 18%.',
          'Led a team of 45 across three shifts and reduced staff turnover from 30% to 14% in 18 months.',
        ] },
        { id: newId(), role: 'Warehouse Supervisor', company: 'Sample Distribution (fictional)', location: 'City', startDate: '2017-03', endDate: '2020-12', bullets: [
          'Introduced daily stock accuracy checks, lifting accuracy from 93% to 99.2%.',
        ] },
      ],
      education: [{ id: newId(), institution: 'Example College (fictional)', degree: 'Diploma', field: 'Business Administration', startYear: '2014', endYear: '2016', details: '' }],
      skills: ['Lean operations', 'Inventory control', 'Excel', 'Team leadership', 'KPI reporting'],
      certifications: ['Lean Six Sigma Yellow Belt (example)'],
    }),
  },
];
