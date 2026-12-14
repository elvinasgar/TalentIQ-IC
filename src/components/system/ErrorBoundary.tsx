import { Component, type ErrorInfo, type ReactNode } from 'react';
import { storage } from '../../services/storage/storageAdapter';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

/**
 * Catches render errors so one broken screen or one bad saved record shows a
 * recovery panel instead of a blank white page.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[TalentIQ] Render error', error, info.componentStack);
  }

  private reload = () => {
    window.location.reload();
  };

  private resetLocalData = () => {
    const ok = window.confirm(
      'This removes CVs, jobs and other data saved in this browser, then reloads the demo data. Continue?',
    );
    if (!ok) return;
    try {
      storage.clearAll();
    } catch {
      // Storage may be blocked. Reloading still gives a clean start.
    }
    window.location.hash = '#/';
    window.location.reload();
  };

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div role="alert" className="flex min-h-dvh items-center justify-center bg-slate-50 px-4 py-10">
        <div className="w-full max-w-md rounded-2xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-200">
          <p className="text-sm font-semibold uppercase tracking-wide text-accent-amber">TalentIQ</p>
          <h1 className="mt-2 text-xl font-semibold text-navy-950">Something went wrong / Xəta baş verdi</h1>
          <p className="mt-3 text-sm text-slate-600">
            The page could not be displayed. Reloading usually fixes this. If it happens again, clear the saved data in this browser.
          </p>
          <p className="mt-2 text-sm text-slate-600">Səhifə göstərilə bilmədi. Adətən yenidən yükləmək kifayətdir.</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={this.reload}
              className="inline-flex h-11 items-center justify-center rounded-lg bg-brand-600 px-5 text-sm font-medium text-white hover:bg-brand-500"
            >
              Reload / Yenidən yüklə
            </button>
            <button
              type="button"
              onClick={this.resetLocalData}
              className="inline-flex h-11 items-center justify-center rounded-lg px-5 text-sm font-medium text-navy-800 ring-1 ring-inset ring-slate-300 hover:bg-slate-50"
            >
              Clear saved data / Məlumatı təmizlə
            </button>
          </div>
        </div>
      </div>
    );
  }
}
