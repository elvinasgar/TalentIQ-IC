// DEMO DATA ONLY. This fictional candidate ("Aysel Karimova") exists so every
// module can be explored before a user enters their own information.
// The UI marks anything sourced from here with a "Demo data" label.

import type {
  Application,
  Portfolio,
  Preferences,
  Profile,
  Resume,
  ResumeVersion,
} from '../types/models';
import { newId, nowIso, todayIso } from '../services/utils/ids';

export const DEMO_PERSONA_NAME = 'Aysel Karimova';

export function demoProfile(): Profile {
  return {
    id: 'demo-profile',
    fullName: DEMO_PERSONA_NAME,
    headline: 'Junior Civil Engineer | Structural Design & Site Coordination',
    email: 'aysel.karimova@example.com',
    phone: '+994 50 000 00 00',
    location: 'Baku, Azerbaijan',
    linkedin: 'linkedin.com/in/example-aysel',
    industry: 'construction',
    level: 'junior',
    currentRole: 'Junior Civil Engineer',
    targetRole: 'Project Engineer',
    bio: 'Civil engineer with two years of experience in residential and commercial construction. I focus on reinforced concrete design checks, quantity take-offs and coordinating site progress with contractors.',
    updatedAt: nowIso(),
  };
}

export function demoPreferences(): Preferences {
  return {
    language: 'en',
    defaultTemplate: 'ats',
    emailReminders: false,
    compactTables: false,
  };
}

export function demoPortfolio(): Portfolio {
  return {
    slug: 'aysel-karimova',
    isPublic: false,
    headline: 'Civil Engineer | Structural Design & Site Coordination',
    bio: 'Two years delivering residential and commercial projects, from design checks through to site handover.',
    skills: ['AutoCAD', 'Revit', 'SAP2000', 'Quantity take-off', 'Method statements', 'Primavera P6'],
    certifications: ['Health & Safety on Construction Sites (demo)'],
    achievements: [
      'Reduced rework on a 12-storey residential block by coordinating structural and MEP drawings.',
      'Cut quantity take-off time for tender packages by about a third using a standard template.',
    ],
    projects: [
      {
        id: 'demo-project-1',
        name: 'Residential Block C – Structural Checks',
        description: 'Reviewed reinforcement details and slab designs for a 12-storey reinforced concrete building.',
        url: '',
      },
    ],
    links: [{ id: 'demo-link-1', label: 'LinkedIn', url: 'https://linkedin.com/in/example-aysel' }],
    documents: [],
    updatedAt: nowIso(),
  };
}

const baseResume = (): Omit<Resume, 'id' | 'title' | 'template' | 'summary' | 'experience' | 'skills' | 'projects' | 'certifications' | 'education' | 'targetRole'> => ({
  language: 'en',
  photo: '',
  photoPosition: 'none',
  accent: '#1f5eff',
  extraSections: [],
  attachment: null,
  personal: {
    fullName: DEMO_PERSONA_NAME,
    headline: 'Junior Civil Engineer',
    email: 'aysel.karimova@example.com',
    phone: '+994 50 000 00 00',
    location: 'Baku, Azerbaijan',
    linkedin: 'linkedin.com/in/example-aysel',
  },
  updatedAt: nowIso(),
  createdAt: nowIso(),
});

export function demoResumes(): Resume[] {
  const strongId = 'demo-resume-main';
  const weakId = 'demo-resume-draft';
  return [
    {
      ...baseResume(),
      id: strongId,
      title: 'Project Engineer (Main)',
      template: 'ats',
      targetRole: 'Project Engineer',
      summary:
        'Civil engineer with two years of experience in reinforced concrete design checks, quantity take-offs and site coordination on residential and commercial projects. Strong in AutoCAD, Revit and SAP2000.',
      experience: [
        {
          id: 'exp-1',
          role: 'Junior Civil Engineer',
          company: 'Example Construction Co. (demo)',
          location: 'Baku',
          startDate: '2024-03',
          endDate: 'Present',
          bullets: [
            'Reviewed reinforcement details and slab designs for a 12-storey residential block, reducing rework by coordinating with MEP drawings.',
            'Prepared quantity take-offs for tender packages, cutting preparation time by about 30% with a standard template.',
            'Coordinated weekly progress meetings with contractors and tracked open RFIs to closure within 5 working days.',
          ],
        },
        {
          id: 'exp-2',
          role: 'Site Engineering Intern',
          company: 'Example Developments (demo)',
          location: 'Baku',
          startDate: '2023-06',
          endDate: '2024-02',
          bullets: [
            'Logged daily site progress and supported inspection checklists for concrete pours.',
            'Assisted with method statements for formwork and scaffolding.',
          ],
        },
      ],
      education: [
        {
          id: 'edu-1',
          institution: 'Azerbaijan Technical University (demo)',
          degree: 'BSc',
          field: 'Civil Engineering',
          startYear: '2019',
          endYear: '2023',
          details: 'Graduation project: design of a 6-storey reinforced concrete office building.',
        },
      ],
      skills: ['AutoCAD', 'Revit', 'SAP2000', 'Quantity take-off', 'Method statements', 'Primavera P6', 'Eurocode 2', 'Microsoft Excel'],
      certifications: ['Health & Safety on Construction Sites (demo)'],
      projects: [],
    },
    {
      ...baseResume(),
      id: weakId,
      title: 'General draft',
      template: 'student',
      targetRole: 'Engineer',
      summary: 'Hardworking engineer who likes teamwork and learning new things.',
      experience: [
        {
          id: 'exp-3',
          role: 'Engineer',
          company: 'Company',
          location: '',
          startDate: '2024-01',
          endDate: 'Present',
          bullets: ['Responsible for various tasks on site.', 'Helped the team.'],
        },
      ],
      education: [],
      skills: ['Teamwork', 'Communication'],
      certifications: [],
      projects: [],
    },
  ];
}

export function demoResumeVersions(): ResumeVersion[] {
  const [main] = demoResumes();
  return [
    {
      id: 'demo-version-1',
      resumeId: main.id,
      label: 'Version 1 – before tender project',
      snapshot: { ...main, id: main.id, title: 'Project Engineer (Main)', updatedAt: nowIso() },
      createdAt: nowIso(),
    },
  ];
}

export function demoApplications(): Application[] {
  const today = todayIso();
  const minusDays = (n: number) => {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d.toISOString().slice(0, 10);
  };
  const plusDays = (n: number) => {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
  };
  const base = { createdAt: nowIso(), updatedAt: nowIso(), resumeVersionId: null };
  return [
    {
      ...base,
      id: newId(),
      company: 'Example Engineering Group (demo)',
      position: 'Project Engineer',
      jobDescription: 'Demo listing: coordinate design reviews, RFIs and site progress for mid-rise residential projects.',
      appliedDate: minusDays(6),
      status: 'interview',
      notes: 'Recruiter screen went well. Prepare examples of RFI handling.',
      interviewDate: plusDays(3),
    },
    {
      ...base,
      id: newId(),
      company: 'Sample Infrastructure LLC (demo)',
      position: 'Structural Engineer',
      jobDescription: 'Demo listing: structural analysis and design checks for commercial buildings.',
      appliedDate: minusDays(12),
      status: 'applied',
      notes: 'Waiting for response. Follow up next week.',
      interviewDate: '',
    },
    {
      ...base,
      id: newId(),
      company: 'Demo Builders',
      position: 'Site Engineer',
      jobDescription: 'Demo listing: supervise site works and inspections.',
      appliedDate: '',
      status: 'saved',
      notes: 'Tailor CV to highlight site coordination.',
      interviewDate: '',
    },
    {
      ...base,
      id: newId(),
      company: 'Sample Consulting (demo)',
      position: 'BIM Coordinator',
      jobDescription: 'Demo listing: coordinate Revit models across disciplines.',
      appliedDate: today,
      status: 'rejected',
      notes: 'Feedback: wanted more hands-on Navisworks experience.',
      interviewDate: '',
    },
  ];
}
