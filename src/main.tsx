import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { ensureDemoSeed } from './services/repositories';
import { ErrorBoundary } from './components/system/ErrorBoundary';

// Seed demo content on first visit so every module has something to show.
// Wrapped so a storage problem can never stop the app from starting.
try {
  ensureDemoSeed();
} catch (error) {
  console.warn('[TalentIQ] Demo seed skipped', error);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
