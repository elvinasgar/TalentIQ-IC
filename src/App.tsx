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
import { SkillGapPage } from './pages/SkillGapPage';
import { VacanciesPage } from './pages/VacanciesPage';
import { FollowUpPage } from './pages/FollowUpPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { MotivationLetterPage } from './pages/MotivationLetterPage';
import { ProfilesPage } from './pages/ProfilesPage';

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
          <Route path="vacancies" element={<VacanciesPage />} />
          <Route path="followup" element={<FollowUpPage />} />
          <Route path="skills" element={<SkillGapPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="letter" element={<MotivationLetterPage />} />
          <Route path="profiles" element={<ProfilesPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/app" replace />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </HashRouter>
  );
}
