import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6 text-center">
      <p className="text-sm font-semibold text-brand-600">404</p>
      <h1 className="mt-2 text-2xl font-semibold text-navy-950">This page doesn’t exist</h1>
      <p className="mt-2 text-sm text-slate-600">The link may be outdated, or the page may not be part of this MVP yet.</p>
      <Link to="/" className="mt-6 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-500">Back to home</Link>
    </div>
  );
}

export default NotFoundPage;
