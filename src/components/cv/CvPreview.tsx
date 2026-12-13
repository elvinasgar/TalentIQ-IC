import type { ReactNode } from 'react';
import type { Resume } from '../../types/models';

function SectionBlock({ title, children, headingClass }: { title: string; children: ReactNode; headingClass: string }) {
  return (
    <section className="mt-5 first:mt-0">
      <h3 className={`mb-2 pb-1 text-[11px] font-bold uppercase tracking-[0.14em] ${headingClass}`}>{title}</h3>
      {children}
    </section>
  );
}

/**
 * Renders a CV in the chosen template. Used for both the on-screen preview
 * and the browser print path. Structure stays single-column for ATS-friendliness
 * on every template; templates differ in emphasis and typography, not in graphics.
 */
export function CvPreview({ resume }: { resume: Resume }) {
  const t = resume.template;
  const headingClass = t === 'executive' ? 'text-navy-900 border-b-2 border-brand-600' : 'text-navy-900 border-b border-slate-300';
  const experienceBlock = resume.experience.length > 0 && (
    <SectionBlock headingClass={headingClass} title="Experience">
      <div className="space-y-4">
        {resume.experience.map((e) => (
          <div key={e.id}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <p className="text-sm font-semibold text-navy-950">
                {e.role || 'Role'}
                {e.company && <span className="font-normal text-slate-600"> — {e.company}</span>}
              </p>
              <p className="text-xs text-slate-500">
                {[e.startDate, e.endDate].filter(Boolean).join(' – ')}
                {e.location && ` · ${e.location}`}
              </p>
            </div>
            {e.bullets.filter(Boolean).length > 0 && (
              <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[13px] leading-relaxed text-slate-700">
                {e.bullets.filter(Boolean).map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </SectionBlock>
  );

  const educationBlock = resume.education.length > 0 && (
    <SectionBlock headingClass={headingClass} title="Education">
      <div className="space-y-3">
        {resume.education.map((e) => (
          <div key={e.id}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <p className="text-sm font-semibold text-navy-950">
                {[e.degree, e.field].filter(Boolean).join(', ') || 'Degree'}
                {e.institution && <span className="font-normal text-slate-600"> — {e.institution}</span>}
              </p>
              <p className="text-xs text-slate-500">{[e.startYear, e.endYear].filter(Boolean).join(' – ')}</p>
            </div>
            {e.details && <p className="mt-0.5 text-[13px] text-slate-700">{e.details}</p>}
          </div>
        ))}
      </div>
    </SectionBlock>
  );

  const skillsBlock = resume.skills.length > 0 && (
    <SectionBlock headingClass={headingClass} title="Skills">
      {t === 'technical' ? (
        <div className="flex flex-wrap gap-1.5">
          {resume.skills.map((s) => (
            <span key={s} className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
              {s}
            </span>
          ))}
        </div>
      ) : (
        <p className="text-[13px] leading-relaxed text-slate-700">{resume.skills.join(' • ')}</p>
      )}
    </SectionBlock>
  );

  const projectsBlock = resume.projects.length > 0 && (
    <SectionBlock headingClass={headingClass} title="Projects">
      <div className="space-y-2">
        {resume.projects.map((p) => (
          <div key={p.id}>
            <p className="text-sm font-semibold text-navy-950">
              {p.name}
              {p.role && <span className="font-normal text-slate-600"> — {p.role}</span>}
            </p>
            {p.description && <p className="text-[13px] text-slate-700">{p.description}</p>}
          </div>
        ))}
      </div>
    </SectionBlock>
  );

  const certsBlock = resume.certifications.length > 0 && (
    <SectionBlock headingClass={headingClass} title="Certifications">
      <ul className="list-disc space-y-0.5 pl-5 text-[13px] text-slate-700">
        {resume.certifications.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
    </SectionBlock>
  );

  const summaryBlock = resume.summary && (
    <SectionBlock headingClass={headingClass} title={t === 'academic' ? 'Research Profile' : 'Professional Summary'}>
      <p className="text-[13px] leading-relaxed text-slate-700">{resume.summary}</p>
    </SectionBlock>
  );

  // Ordering per template.
  const order: Record<Resume['template'], ReactNode[]> = {
    ats: [summaryBlock, experienceBlock, educationBlock, skillsBlock, certsBlock, projectsBlock],
    academic: [summaryBlock, educationBlock, experienceBlock, projectsBlock, skillsBlock, certsBlock],
    student: [summaryBlock, educationBlock, projectsBlock, experienceBlock, skillsBlock, certsBlock],
    executive: [summaryBlock, experienceBlock, skillsBlock, educationBlock, certsBlock, projectsBlock],
    technical: [summaryBlock, skillsBlock, projectsBlock, experienceBlock, educationBlock, certsBlock],
  };

  return (
    <article id="cv-print-area" aria-label="CV preview" className="mx-auto w-full max-w-[21cm] rounded-lg bg-white p-8 shadow-md ring-1 ring-slate-200 sm:p-10">
      <header className={t === 'executive' ? 'mb-5 -mx-8 -mt-8 rounded-t-lg bg-navy-900 px-8 pb-5 pt-7 text-white sm:-mx-10 sm:-mt-10 sm:px-10 sm:pt-9' : 'mb-5 border-b border-slate-200 pb-4'}>
        <h2 className={`font-semibold tracking-tight ${t === 'executive' ? 'text-2xl text-white' : 'text-2xl text-navy-950'}`}>
          {resume.personal.fullName || 'Your Name'}
        </h2>
        {resume.personal.headline && (
          <p className={`mt-0.5 text-sm ${t === 'executive' ? 'text-brand-100' : 'text-brand-600'}`}>{resume.personal.headline}</p>
        )}
        <p className={`mt-2 text-xs ${t === 'executive' ? 'text-slate-300' : 'text-slate-500'}`}>
          {[resume.personal.email, resume.personal.phone, resume.personal.location, resume.personal.linkedin].filter(Boolean).join('  ·  ') || 'Add contact details'}
        </p>
      </header>
      {order[t].filter(Boolean)}
      {resume.experience.length === 0 && resume.education.length === 0 && !resume.summary && (
        <p className="mt-8 text-center text-sm text-slate-400">Start filling in the editor to see your CV take shape.</p>
      )}
    </article>
  );
}
