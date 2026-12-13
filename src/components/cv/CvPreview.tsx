import type { ReactNode } from 'react';
import type { Resume } from '../../types/models';

/**
 * Renders a CV in the chosen template. Used for the on-screen preview and print.
 * "ats" and "technical" stay single-column with no photo. "modern" uses a two-column
 * sidebar layout, which ATS parsers may read in the wrong order.
 */
export function CvPreview({ resume }: { resume: Resume }) {
  const t = resume.template;
  const accent = resume.accent || '#1f5eff';
  const photoAllowed = t !== 'ats';
  const showPhoto = photoAllowed && !!resume.photo && resume.photoPosition !== 'none';
  const isSidebar = t === 'modern';

  const headingStyle = t === 'minimal' || isSidebar ? { color: accent } : undefined;
  const headingClass =
    t === 'executive' ? 'text-navy-900 border-b-2 border-brand-600' : 'text-navy-900 border-b border-slate-300';

  const block = (key: string, title: string, children: ReactNode) => ({ key, title, children });

  const sections = {
    summary: resume.summary
      ? block('summary', t === 'academic' ? 'Research Profile' : 'Professional Summary',
          <p className="text-[13px] leading-relaxed text-slate-700">{resume.summary}</p>)
      : null,
    experience: resume.experience.length
      ? block('experience', 'Experience', (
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
          </div>))
      : null,
    education: resume.education.length
      ? block('education', 'Education', (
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
          </div>))
      : null,
    skills: resume.skills.length
      ? block('skills', 'Skills', t === 'technical' || isSidebar ? (
          <div className="flex flex-wrap gap-1.5">
            {resume.skills.map((s) => (
              <span key={s} className={`rounded px-2 py-0.5 text-xs ${isSidebar ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-700'}`}>{s}</span>
            ))}
          </div>) : (
          <p className="text-[13px] leading-relaxed text-slate-700">{resume.skills.join(' • ')}</p>))
      : null,
    certifications: resume.certifications.length
      ? block('certifications', 'Certifications', (
          <ul className={`list-disc space-y-0.5 pl-5 text-[13px] ${isSidebar ? 'text-white/90' : 'text-slate-700'}`}>
            {resume.certifications.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>))
      : null,
    projects: resume.projects.length
      ? block('projects', 'Projects', (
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
          </div>))
      : null,
  };

  const extras = resume.extraSections
    .filter((x) => x.title.trim() || x.body.trim())
    .map((x) =>
      block(x.id, x.title || 'Additional information', (
        <p className="whitespace-pre-line text-[13px] leading-relaxed text-slate-700">{x.body}</p>
      )),
    );

  const order: Record<Resume['template'], (keyof typeof sections)[]> = {
    ats: ['summary', 'experience', 'education', 'skills', 'certifications', 'projects'],
    minimal: ['summary', 'experience', 'education', 'skills', 'certifications', 'projects'],
    modern: ['summary', 'experience', 'projects', 'education'],
    academic: ['summary', 'education', 'experience', 'projects', 'skills', 'certifications'],
    student: ['summary', 'education', 'projects', 'experience', 'skills', 'certifications'],
    executive: ['summary', 'experience', 'skills', 'education', 'certifications', 'projects'],
    technical: ['summary', 'skills', 'projects', 'experience', 'education', 'certifications'],
  };

  const sidebarKeys: (keyof typeof sections)[] = ['skills', 'certifications'];

  const renderSection = (b: { key: string; title: string; children: ReactNode }) => (
    <section key={b.key} className="mt-5 first:mt-0">
      <h3 className={`mb-2 pb-1 text-[11px] font-bold uppercase tracking-[0.14em] ${headingClass}`} style={headingStyle}>{b.title}</h3>
      {b.children}
    </section>
  );

  const photo = showPhoto ? (
    <img src={resume.photo} alt="" className={`h-24 w-24 rounded-full object-cover ${isSidebar ? 'ring-4 ring-white/30' : 'ring-2 ring-slate-200'}`} />
  ) : null;

  const contactLine = [resume.personal.email, resume.personal.phone, resume.personal.location, resume.personal.linkedin].filter(Boolean);

  const headerText = (light: boolean) => (
    <>
      <h2 className={`font-semibold tracking-tight ${light ? 'text-2xl text-white' : 'text-2xl text-navy-950'}`}>{resume.personal.fullName || 'Your Name'}</h2>
      {resume.personal.headline && <p className={`mt-0.5 text-sm ${light ? 'text-white/80' : 'text-brand-600'}`} style={!light ? { color: t === 'minimal' ? accent : undefined } : undefined}>{resume.personal.headline}</p>}
      {!isSidebar && (
        <p className={`mt-2 text-xs ${t === 'executive' ? 'text-slate-300' : 'text-slate-500'}`}>
          {contactLine.join('  ·  ') || 'Add contact details'}
        </p>
      )}
    </>
  );

  const body = (
    <>
      {order[t].map((k) => sections[k]).filter(Boolean).map((b) => renderSection(b!))}
      {extras.map((b) => renderSection(b))}
    </>
  );

  let content: ReactNode;

  if (isSidebar) {
    content = (
      <div className="-m-8 grid min-h-full grid-cols-[38%_62%] sm:-m-10">
        <aside className="flex min-w-0 flex-col gap-4 rounded-l-lg p-5 text-white" style={{ backgroundColor: accent }}>
          {resume.photoPosition === 'sidebar' && photo && <div className="flex justify-center">{photo}</div>}
          <div className="min-w-0 space-y-1.5 break-words text-xs text-white/90">
            <p className="text-[10px] font-bold uppercase tracking-wider text-white">Contact</p>
            {contactLine.map((c) => <p key={c} className="break-words">{c}</p>)}
          </div>
          {[...sidebarKeys].map((k) => (sections[k] ? <div key={k} className="min-w-0"><p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-white">{sections[k]!.title}</p>{sections[k]!.children}</div> : null))}
        </aside>
        <div className="p-6 sm:p-8">
          <header className="mb-4 border-b border-slate-200 pb-3">{headerText(false)}</header>
          {order.modern.map((k) => sections[k]).filter(Boolean).map((b) => renderSection(b!))}
          {extras.map((b) => renderSection(b))}
        </div>
      </div>
    );
  } else if (t === 'executive') {
    content = (
      <>
        <header className="-mx-8 -mt-8 mb-5 flex items-center gap-5 rounded-t-lg bg-navy-900 px-8 pb-5 pt-7 text-white sm:-mx-10 sm:-mt-10 sm:px-10 sm:pt-9">
          {resume.photoPosition === 'top-left' && photo}
          <div className="min-w-0 flex-1">{headerText(true)}</div>
          {resume.photoPosition === 'top-right' && photo}
        </header>
        {body}
      </>
    );
  } else if (t === 'minimal') {
    content = (
      <>
        <header className="mb-5 border-b-2 pb-4" style={{ borderColor: accent }}>
          <div className={`flex items-center gap-5 ${resume.photoPosition === 'top-right' ? 'flex-row-reverse text-right' : ''}`}>
            {showPhoto && (resume.photoPosition === 'top-left' || resume.photoPosition === 'top-right' || resume.photoPosition === 'sidebar') && photo}
            <div className="min-w-0 flex-1">{headerText(false)}</div>
          </div>
        </header>
        {body}
      </>
    );
  } else {
    content = (
      <>
        <header className="mb-5 border-b border-slate-200 pb-4">
          <div className={`flex items-center gap-5 ${resume.photoPosition === 'top-right' ? 'flex-row-reverse text-right' : ''}`}>
            {showPhoto && (resume.photoPosition === 'top-left' || resume.photoPosition === 'top-right') && photo}
            <div className="min-w-0 flex-1">{headerText(false)}</div>
          </div>
        </header>
        {body}
      </>
    );
  }

  return (
    <article id="cv-print-area" aria-label="CV preview" className="mx-auto w-full max-w-[21cm] overflow-hidden rounded-lg bg-white p-8 shadow-md ring-1 ring-slate-200 sm:p-10">
      {content}
      {resume.experience.length === 0 && resume.education.length === 0 && !resume.summary && (
        <p className="mt-8 text-center text-sm text-slate-400">Start filling in the editor to see your CV take shape.</p>
      )}
    </article>
  );
}
