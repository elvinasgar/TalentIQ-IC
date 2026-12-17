// LinkedIn and GitHub text drafts built from the CV. Rule-based templates (demo). Review before publishing.
import type { Profile, Resume } from '../../types/models';
import type { Lang } from '../../i18n/useLanguage';

export function linkedinHeadline(resume: Resume, profile: Profile): string {
  const role = resume.targetRole || profile.targetRole || resume.personal.headline || profile.currentRole;
  const skills = resume.skills.slice(0, 3).join(' · ');
  return [role, skills].filter(Boolean).join(' | ').slice(0, 220);
}

export function linkedinAbout(resume: Resume, profile: Profile, lang: Lang): string {
  const name = resume.personal.fullName || profile.fullName;
  const summary = resume.summary || profile.bio;
  const skills = resume.skills.slice(0, 8).join(', ');
  if (lang === 'az') {
    return [
      `${name} · ${resume.targetRole || profile.targetRole || 'peşəkar'}`,
      '',
      summary,
      '',
      skills ? `Əsas bacarıqlar: ${skills}.` : '',
      'Maraqlı layihələr və əməkdaşlıq imkanları üçün əlaqə saxlayın.',
    ].join('\n').trim();
  }
  return [
    `${name} · ${resume.targetRole || profile.targetRole || 'professional'}`,
    '',
    summary,
    '',
    skills ? `Core skills: ${skills}.` : '',
    'Open to conversations about relevant projects and opportunities.',
  ].join('\n').trim();
}

export function githubReadme(resume: Resume, profile: Profile): string {
  const name = resume.personal.fullName || profile.fullName;
  const role = resume.targetRole || profile.targetRole || resume.personal.headline;
  const lines = [
    `# Hi, I'm ${name}`,
    '',
    role ? `**${role}**` : '',
    '',
    resume.summary,
    '',
  ];
  if (resume.skills.length) {
    lines.push('## Skills', '', resume.skills.map((s) => `- ${s}`).join('\n'), '');
  }
  if (resume.projects.length) {
    lines.push('## Projects', '');
    resume.projects.forEach((p) => {
      lines.push(`- **${p.name}**${p.role ? ` (${p.role})` : ''}${p.description ? ': ' + p.description : ''}${p.url ? ` · ${p.url}` : ''}`);
    });
    lines.push('');
  }
  if (resume.personal.email) lines.push(`## Contact`, '', `Email: ${resume.personal.email}`, '');
  return lines.filter((l, i, arr) => !(l === '' && arr[i - 1] === '')).join('\n').trim();
}
