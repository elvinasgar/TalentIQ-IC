import { cloneData } from '../utils/clone';
import type { ExperienceEntry, EducationEntry, ExtraSection, ProjectEntry, Resume, ResumeTemplate } from '../../types/models';
import { newId, nowIso } from '../utils/ids';

export const TEMPLATE_INFO: Record<ResumeTemplate, { label: string; description: string }> = {
  ats: {
    label: 'ATS-friendly',
    description: 'Single column, plain headings and no graphics. Parsing depends on each system; no compatibility is guaranteed.',
  },
  minimal: {
    label: 'Minimal',
    description: 'Clean single column with a thin accent line. Good for most roles. Photo can be placed top-left or top-right.',
  },
  modern: {
    label: 'Modern sidebar',
    description: 'Two columns with a coloured sidebar and optional photo. Visually strong, but two-column layouts can confuse ATS parsers.',
  },
  academic: {
    label: 'Academic CV',
    description: 'Emphasises education, research, publications and teaching, in chronological order.',
  },
  student: {
    label: 'Student CV',
    description: 'Leads with education, projects and coursework for students and recent graduates.',
  },
  executive: {
    label: 'Executive CV',
    description: 'Leads with a strong summary and leadership scope, with a bold header.',
  },
  technical: {
    label: 'Technical resume',
    description: 'Puts a skills block first, followed by projects and technical experience.',
  },
};

export function emptyExperience(): ExperienceEntry {
  return { id: newId(), role: '', company: '', location: '', startDate: '', endDate: '', bullets: [''] };
}

export function emptyEducation(): EducationEntry {
  return { id: newId(), institution: '', degree: '', field: '', startYear: '', endYear: '', details: '' };
}

export function emptyProject(): ProjectEntry {
  return { id: newId(), name: '', role: '', description: '', url: '', tags: [] };
}

export function createBlankResume(title = 'New CV', template: ResumeTemplate = 'ats'): Resume {
  return {
    id: newId(),
    title,
    template,
    language: 'en',
    targetRole: '',
    personal: { fullName: '', headline: '', email: '', phone: '', location: '', linkedin: '' },
    summary: '',
    experience: [emptyExperience()],
    education: [emptyEducation()],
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
  };
}

export function duplicateResume(resume: Resume, title: string): Resume {
  return {
    ...cloneData(resume),
    id: newId(),
    title,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
}

/** Field-level validation used before saving. Returns a map of field -> message. */
export function validateResume(resume: Resume): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!resume.title.trim()) errors.title = 'Give this CV a name so you can find it later.';
  if (!resume.personal.fullName.trim()) errors['personal.fullName'] = 'Full name is required.';
  if (resume.personal.email && !/^\S+@\S+\.\S+$/.test(resume.personal.email)) errors['personal.email'] = 'Enter a valid email address.';
  if (resume.personal.linkedin && /\s/.test(resume.personal.linkedin)) errors['personal.linkedin'] = 'Remove spaces from the LinkedIn URL.';
  resume.experience.forEach((e, i) => {
    if (e.startDate && !/^\d{4}-\d{2}$/.test(e.startDate)) errors[`experience.${i}.startDate`] = 'Use the format YYYY-MM.';
    if (e.endDate && e.endDate.toLowerCase() !== 'present' && !/^\d{4}-\d{2}$/.test(e.endDate)) errors[`experience.${i}.endDate`] = 'Use YYYY-MM or "Present".';
  });
  return errors;
}

export function parseList(text: string): string[] {
  return text
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .filter((s, i, arr) => arr.findIndex((x) => x.toLowerCase() === s.toLowerCase()) === i);
}

export function emptyExtraSection(): ExtraSection {
  return { id: newId(), title: '', body: '' };
}

/** Fills in fields that older saved CVs do not have, so nothing breaks after an update. */
export function normalizeResume(raw: Partial<Resume> & { id: string }): Resume {
  const blank = createBlankResume(raw.title ?? 'CV', raw.template ?? 'ats');
  return {
    ...blank,
    ...raw,
    personal: { ...blank.personal, ...(raw.personal ?? {}) },
    photo: raw.photo ?? '',
    photoPosition: raw.photoPosition ?? 'none',
    accent: raw.accent ?? '#1f5eff',
    extraSections: raw.extraSections ?? [],
    attachment: raw.attachment ?? null,
  } as Resume;
}
