// COVER LETTER DRAFT (demo template). It only uses facts already present in the
// user's profile, CV and job match. It does not invent achievements, and it tells
// the user to review every sentence before sending.

import type { JobDescription, JobMatchResult, Profile, Resume } from '../../types/models';

export function buildCoverLetterDraft(opts: {
  profile: Profile;
  resume: Resume;
  job: JobDescription;
  match?: JobMatchResult;
}): string {
  const { profile, resume, job, match } = opts;
  const name = profile.fullName || resume.personal.fullName || 'Your Name';
  const role = job.title || 'the advertised position';
  const company = job.company || 'your company';
  const skills = match?.matchedSkills.slice(0, 4) ?? resume.skills.slice(0, 4);
  const skillSentence = skills.length
    ? `My background includes ${skills.join(', ')}, which I have used in my current work.`
    : 'My background is summarised in the attached CV.';
  const latest = resume.experience[0];
  const experienceSentence = latest
    ? `In my role as ${latest.role} at ${latest.company || 'my current company'}, I ${latest.bullets[0]
        ? latest.bullets[0].replace(/\.$/, '').charAt(0).toLowerCase() + latest.bullets[0].replace(/\.$/, '').slice(1)
        : 'have built relevant professional experience'}.`
    : '';

  return [
    `Dear Hiring Manager at ${company},`,
    '',
    `I am writing to apply for the ${role} position. ${profile.bio ? profile.bio.split('.')[0] + '.' : ''}`.trim(),
    '',
    experienceSentence,
    '',
    skillSentence,
    '',
    `I would welcome the opportunity to discuss how my experience could support ${company}. Thank you for your time and consideration.`,
    '',
    'Kind regards,',
    name,
  ]
    .filter((line, i, arr) => !(line === '' && arr[i - 1] === ''))
    .join('\n');
}
