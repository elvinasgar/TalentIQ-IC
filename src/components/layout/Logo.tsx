import { Link } from 'react-router-dom';
import logo from '../../assets/logo.png';

/**
 * IndustrCONS IRE-3 logo. Clicking it always returns to the main (landing) page.
 * `withText` adds the "TalentIQ by IndustrCons" wordmark beside the logo.
 */
export function Logo({ onDark = false, className = '', withText = false }: { onDark?: boolean; className?: string; withText?: boolean }) {
  const img = <img src={logo} alt="IndustrCONS IRE-3" className={`h-10 w-auto select-none ${className}`} draggable={false} />;
  return (
    <Link
      to="/"
      aria-label="TalentIQ by IndustrCons – home"
      className={
        onDark
          ? 'inline-flex items-center rounded-lg bg-white px-3 py-2 shadow-sm ring-1 ring-white/10 transition hover:bg-slate-50'
          : 'inline-flex items-center gap-3 rounded-lg transition hover:opacity-80'
      }
    >
      {img}
      {withText && (
        <span className="leading-tight">
          <span className="block text-sm font-semibold text-navy-950">TalentIQ</span>
          <span className="block text-[11px] text-slate-500">by IndustrCons</span>
        </span>
      )}
    </Link>
  );
}
