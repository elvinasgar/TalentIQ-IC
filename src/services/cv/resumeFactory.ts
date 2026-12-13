import type { ExperienceEntry, EducationEntry, ProjectEntry, Resume, ResumeTemplate } from '../../types/models';
import { newId, nowIso } from '../utils/ids';

export const TEMPLATE_INFO: Record<ResumeTemplate, { label: string; description: string }> = {
  ats: {
    label: 'ATS-friendly',
    description: 'Single column, plain headings and no graphics. Parsing depends on each system; no compatibility is guaranteed.',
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
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
}

export function duplicateResume(resume: Resume, title: string): Resume {
  return {
    ...structuredClone(resume),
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
