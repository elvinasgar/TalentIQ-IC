import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { CvStudioPage } from './pages/CvStudioPage';
import { CvAnalysisPage } from './pages/CvAnalysisPage';
import { JobMatchingPage } from './pages/JobMatchingPage';
import { RoadmapPage } from './pages/RoadmapPage';
import { InterviewPage } from './pages/InterviewPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { TrackerPage } from './pages/TrackerPage';
import { SettingsPage } from './pages/SettingsPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { EmailGuidePage } from './pages/EmailGuidePage';

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/app" element={<AppShell />}>
          <Route index element={<DashboardPage />} />
          <Route path="cv" element={<CvStudioPage />} />
          <Route path="cv/analysis" element={<CvAnalysisPage />} />
          <Route path="jobs" element={<JobMatchingPage />} />
          <Route path="roadmap" element={<RoadmapPage />} />
          <Route path="interview" element={<InterviewPage />} />
          <Route path="portfolio" element={<PortfolioPage />} />
          <Route path="tracker" element={<TrackerPage />} />
          <Route path="email" element={<EmailGuidePage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/app" replace />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </HashRouter>
  );
}
