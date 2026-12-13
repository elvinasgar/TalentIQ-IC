import type { ResumeTemplate } from '../../types/models';
import { TEMPLATE_INFO } from '../../services/cv/resumeFactory';

/** Small schematic thumbnails so users can pick a layout visually, like a template gallery. */
function Thumb({ template, accent }: { template: ResumeTemplate; accent: string }) {
  const bar = 'h-1.5 rounded bg-slate-300';
  const soft = 'h-1 rounded bg-slate-200';
  if (template === 'modern') {
    return (
      <div className="flex h-full gap-1 p-2">
        <div className="w-1/3 rounded-sm p-1" style={{ backgroundColor: accent }}>
          <div className="mb-1 h-3 w-3 rounded-full bg-white/80" />
          <div className="h-1 rounded bg-white/70" />
        </div>
        <div className="flex-1 space-y-1 pt-1">
          <div className={bar} />
          <div className={soft} />
          <div className={soft} />
          <div className={soft} />
        </div>
      </div>
    );
  }
  if (template === 'executive') {
    return (
      <div className="h-full p-2">
        <div className="mb-2 h-6 rounded-sm bg-navy-900" />
        <div className="space-y-1">
          <div className={bar} />
          <div className={soft} />
          <div className={soft} />
        </div>
      </div>
    );
  }
  if (template === 'minimal') {
    return (
      <div className="h-full space-y-1.5 p-3">
        <div className="h-2 w-2/3 rounded bg-slate-700" />
        <div className="h-0.5 w-full rounded" style={{ backgroundColor: accent }} />
        <div className={soft} />
        <div className={soft} />
        <div className={soft} />
      </div>
    );
  }
  return (
    <div className="h-full space-y-1.5 p-3">
      <div className="h-2 w-2/3 rounded bg-slate-700" />
      <div className={soft} />
      <div className={bar} />
      <div className={soft} />
      <div className={soft} />
    </div>
  );
}

export function TemplateGallery({ value, accent, onSelect }: { value: ResumeTemplate; accent: string; onSelect: (t: ResumeTemplate) => void }) {
  return (
    <div role="radiogroup" aria-label="Choose a template" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {(Object.keys(TEMPLATE_INFO) as ResumeTemplate[]).map((t) => {
        const selected = value === t;
        return (
          <button
            key={t}
            role="radio"
            aria-checked={selected}
            onClick={() => onSelect(t)}
            className={`group overflow-hidden rounded-xl border text-left transition ${selected ? 'border-brand-600 ring-2 ring-brand-500/30' : 'border-slate-200 hover:border-brand-200'}`}
          >
            <div className="h-28 bg-white">
              <Thumb template={t} accent={accent} />
            </div>
            <div className="border-t border-slate-200 bg-slate-50 px-3 py-2">
              <p className="text-xs font-semibold text-navy-900">{TEMPLATE_INFO[t].label}</p>
              <p className="text-[11px] text-slate-500">{t === 'ats' || t === 'modern' ? 'ATS check recommended' : 'Visual layout'}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
