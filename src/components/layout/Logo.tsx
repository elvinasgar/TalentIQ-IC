import { Link } from 'react-router-dom';
import logo from '../../assets/logo.png';

/** IndustrCONS IRE-3 logo. Clicking it always returns to the main (landing) page. */
export function Logo({ onDark = false, className = '' }: { onDark?: boolean; className?: string }) {
  const img = (
    <img
      src={logo}
      alt="IndustrCONS IRE-3 – back to TalentIQ home"
      className={`h-10 w-auto select-none ${className}`}
      draggable={false}
    />
  );
  return (
    <Link
      to="/"
      aria-label="TalentIQ home"
      className={
        onDark
          ? 'inline-flex items-center rounded-lg bg-white px-3 py-2 shadow-sm ring-1 ring-white/10 transition hover:bg-slate-50'
          : 'inline-flex items-center rounded-lg transition hover:opacity-80'
      }
    >
      {img}
    </Link>
  );
}
